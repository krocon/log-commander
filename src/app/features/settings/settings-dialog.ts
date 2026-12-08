import { serial } from '../../shared/serial';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LogApi } from '../../core/log/log-api';
import {
  I18nService,
  LanguageOption,
  TranslationKey,
  isLanguageSetting,
  resolveLocale,
} from '../../core/i18n/i18n.service';
import { formatBytes } from '../../shared/format';
import { Profile } from '../../core/log/log.models';
import { describeError, isSuperseded, toAppError } from '../../core/errors/app-error';
import {
  COLOR_TOKENS,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  MAX_SPOOL_LIMIT_MB,
  MIN_SPOOL_LIMIT_MB,
} from '../../core/settings/settings.models';
import { SettingsService } from '../../core/settings/settings.service';
import { ThemeService } from '../../core/theme/theme.service';
import { LogSessionService } from '../sessions/log-session.service';
import { formatMapping, newProfileId, parseMapping } from './profile-logic';
import { draftFromInference, parseLayouts } from '../sessions/format-logic';
import { UpdateService } from '../update/update.service';
import { McpSettingsComponent } from '../mcp/mcp-settings';

@Component({
  selector: 'app-settings-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [McpSettingsComponent],
  template: `
    <dialog #dialog (close)="closed.emit()" [attr.aria-label]="i18n.t('settings.title')">
      <header>
        <h2>{{ i18n.t('settings.title') }}</h2>
        <button type="button" [attr.aria-label]="i18n.t('common.close')" (click)="dialog.close()">
          ×
        </button>
      </header>
      <div class="body">
        <section>
          <h3>{{ i18n.t('settings.appearance') }}</h3>
          <label>
            {{ i18n.t('settings.language') }}
            <select [value]="i18n.languageSetting()" (change)="setLanguage($event)">
              @for (opt of i18n.options; track opt.code) {
                <option [value]="opt.code" [selected]="opt.code === i18n.languageSetting()">
                  {{ languageOptionLabel(opt) }}
                </option>
              }
            </select>
          </label>
          <div class="scheme-row">
            <span>
              {{ i18n.t('settings.colorScheme') }}
              <strong>{{ schemeName() }}</strong>
            </span>
            <button type="button" aria-haspopup="dialog" (click)="theme.pickerOpen.set(true)">
              {{ i18n.t('settings.chooseColorScheme') }}
            </button>
          </div>
          <div class="scheme-row">
            <span>{{ i18n.t('settings.shortcutsHint') }}</span>
            <button type="button" aria-haspopup="dialog" (click)="openShortcuts.emit()">
              {{ i18n.t('settings.shortcutsButton') }}
            </button>
          </div>
          <label>
            {{ i18n.t('settings.fontSize') }}
            <input
              type="number"
              [min]="minFont"
              [max]="maxFont"
              [value]="settings().fontSize"
              (change)="setFont($event)"
            />
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="settings().showLineNumbers"
              (change)="setCheck('showLineNumbers', $event)"
            />
            {{ i18n.t('settings.showLineNumbers') }}
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="settings().showOverviewRuler"
              (change)="setCheck('showOverviewRuler', $event)"
            />
            {{ i18n.t('settings.showOverviewRuler') }}
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="settings().showTimeline"
              (change)="setCheck('showTimeline', $event)"
            />
            {{ i18n.t('settings.showTimeline') }}
          </label>
        </section>

        <section>
          <h3>{{ i18n.t('settings.behavior') }}</h3>
          <label class="check">
            <input type="checkbox" [checked]="settings().keepOnRotate" (change)="setKeep($event)" />
            {{ i18n.t('settings.keepOnRotate') }}
          </label>
          <label>
            {{ i18n.t('settings.spoolLimit') }}
            <input
              type="number"
              [min]="minSpool"
              [max]="maxSpool"
              step="64"
              [value]="settings().spoolLimitMb"
              [title]="i18n.t('settings.spoolLimitTitle')"
              (change)="setSpoolLimit($event)"
            />
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="settings().update.checkAtStart"
              [title]="i18n.t('settings.updateCheckAtStartTitle')"
              (change)="setUpdateCheck($event)"
            />
            {{ i18n.t('settings.updateCheckAtStart') }}
          </label>
          <p class="kept" role="status">
            <button type="button" [disabled]="update.checking()" (click)="update.check(true)">
              {{ i18n.t('settings.updateCheckNow') }}
            </button>
            {{ update.result() }}
          </p>
          <!-- Security review of 016 (L4): kept spools stay until deleted here. -->
          <p class="kept" role="status">
            @if (kept(); as k) {
              {{ i18n.t('settings.keptSpools', { count: k.count, size: keptSize() }) }}
              <button type="button" [disabled]="!k.count" (click)="deleteKept()">
                {{ i18n.t('common.delete') }}
              </button>
            } @else {
              {{ i18n.t('settings.keptSpoolsNone') }}
            }
          </p>
        </section>

        <!-- Prompt 022: AI control over MCP. -->
        <app-mcp-settings />

        <section>
          <h3>{{ i18n.t('settings.customLevelColors') }}</h3>
          <div class="colors">
            @for (item of colorTokens; track item.token) {
              <label>
                <input
                  type="color"
                  [value]="colorOf(item.token)"
                  (input)="setColor(item.token, $event)"
                />
                {{ colorTokenLabel(item.token) }}
              </label>
            }
          </div>
          <button type="button" (click)="resetColors()">
            {{ i18n.t('settings.resetColors') }}
          </button>
        </section>

        <section>
          <h3>{{ i18n.t('settings.customProfiles') }}</h3>
          @for (profile of settings().customProfiles; track profile.id) {
            <div class="profile-row">
              <span class="name">{{ profile.name }}</span>
              <code>{{ profile.patterns[0] ?? profile.layouts?.[0] }}</code>
              <button type="button" (click)="editProfile(profile)">
                {{ i18n.t('common.edit') }}
              </button>
              <button type="button" (click)="deleteProfile(profile.id)">
                {{ i18n.t('common.delete') }}
              </button>
            </div>
          }
          <div class="profile-form">
            <label>
              {{ i18n.t('common.name') }}
              <input #name type="text" [value]="draft().name" />
            </label>
            <label>
              {{ i18n.t('settings.profilePattern') }}
              <input
                #pattern
                type="text"
                spellcheck="false"
                [value]="draft().pattern"
                placeholder="^\\[(?P<level>\\w+)\\]"
              />
            </label>
            <label>
              {{ i18n.t('settings.profileMapping') }}
              <textarea #mapping rows="3" spellcheck="false" [value]="draft().mapping"></textarea>
            </label>
            <label>
              {{ i18n.t('settings.profileLayouts') }}
              <textarea
                #layouts
                rows="3"
                spellcheck="false"
                [value]="draft().layouts"
                placeholder="^(?P<timestamp>S+ S+) (?P<level>w+) (?P<message>.*)$"
              ></textarea>
            </label>
            <div class="preview-input">
              <label>
                {{ i18n.t('settings.sampleLine') }}
                <input #sampleLine type="text" spellcheck="false" />
              </label>
              <button
                type="button"
                (click)="
                  testLayout(
                    name.value,
                    pattern.value,
                    mapping.value,
                    layouts.value,
                    sampleLine.value
                  )
                "
              >
                {{ i18n.t('common.test') }}
              </button>
            </div>
            @if (preview(); as p) {
              <div
                class="preview"
                role="status"
                [attr.aria-label]="i18n.t('settings.fieldPreviewAria')"
              >
                @if (!p.matched) {
                  <p class="hint">{{ i18n.t('settings.layoutNoMatch') }}</p>
                }
                <dl>
                  @for (f of p.fields; track f.label) {
                    <dt>{{ f.label }}</dt>
                    <dd>{{ f.value }}</dd>
                  }
                </dl>
              </div>
            }
            @if (inferredLayout(); as layout) {
              <button type="button" (click)="adoptInference(layout)">
                {{ i18n.t('settings.adoptInference') }}
              </button>
            }
            @if (profileError(); as error) {
              <p class="error" role="alert">{{ error }}</p>
            }
            <button
              type="button"
              (click)="saveProfile(name.value, pattern.value, mapping.value, layouts.value)"
            >
              {{ draft().id ? i18n.t('settings.saveProfile') : i18n.t('settings.addProfile') }}
            </button>
          </div>
        </section>
      </div>
    </dialog>
  `,
  styles: `
    .kept {
      display: flex;
      gap: 8px;
      align-items: center;
      margin: 6px 0 0;
      font-size: 12px;
    }
    dialog {
      width: min(620px, calc(100vw - 32px));
      max-height: calc(100vh - 48px);
      padding: 0;
      background: var(--bg-panel);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 45%);
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
    }
    h2 {
      margin: 0;
      font-size: 14px;
    }
    h3 {
      margin: 0 0 8px;
      font-size: 12px;
      color: var(--text-dim);
    }
    .body {
      overflow: auto;
      padding: 14px;
      display: grid;
      gap: 18px;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 3px;
      margin-bottom: 8px;
      font-size: 12px;
    }
    .scheme-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 12px;
    }
    label.check {
      flex-direction: row;
      align-items: center;
      gap: 6px;
    }
    .colors {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
      gap: 2px 10px;
    }
    .colors label {
      flex-direction: row;
      align-items: center;
      gap: 6px;
      margin-bottom: 4px;
    }
    input[type='color'] {
      width: 28px;
      height: 22px;
      padding: 0;
    }
    .profile-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    .profile-row code {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--text-dim);
    }
    .profile-form {
      margin-top: 8px;
      padding: 10px;
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .profile-form input,
    .profile-form textarea {
      font-family: var(--font-mono);
    }
    .profile-form button {
      border-color: var(--border);
    }
    .preview-input {
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }
    .preview-input label {
      flex: 1;
    }
    .preview-input button {
      margin-bottom: 8px;
    }
    .preview {
      margin: 0 0 8px;
      font-size: 12px;
    }
    .preview dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 2px 10px;
      margin: 0;
    }
    .preview dt {
      color: var(--text-dim);
    }
    .preview dd {
      margin: 0;
      font-family: var(--font-mono);
      white-space: pre;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hint {
      margin: 0 0 4px;
      color: var(--text-dim);
    }
    .error {
      color: var(--danger);
      margin: 0 0 8px;
      font-size: 12px;
    }
  `,
})
export class SettingsDialogComponent implements OnInit {
  private readonly settingsService = inject(SettingsService);
  protected readonly i18n = inject(I18nService);
  private readonly sessions = inject(LogSessionService);
  private readonly api = inject(LogApi);
  protected readonly update = inject(UpdateService);
  protected readonly settings = this.settingsService.settings;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly closed = output<void>();
  /** Prompt 021: the shortcut editor. */
  readonly openShortcuts = output<void>();

  protected readonly colorTokens = COLOR_TOKENS;
  protected readonly minFont = MIN_FONT_SIZE;
  protected readonly maxFont = MAX_FONT_SIZE;
  protected readonly minSpool = MIN_SPOOL_LIMIT_MB;
  protected readonly maxSpool = MAX_SPOOL_LIMIT_MB;
  protected readonly profileError = signal<string | null>(null);
  protected readonly draft = signal({ id: '', name: '', pattern: '', mapping: '', layouts: '' });
  protected readonly preview = signal<{
    matched: boolean;
    fields: { label: string; value: string }[];
  } | null>(null);
  /** The active tab's file fits no built-in format, but the inference found one. */
  protected readonly inferredLayout = computed(
    () => this.sessions.active()?.columns()?.inferredLayout ?? null,
  );

  /** Prompt 020: the scheme is chosen in the picker; here its name. */
  protected readonly theme = inject(ThemeService);
  protected readonly schemeName = computed(() => {
    const name = this.theme.active()?.name ?? '';
    return this.theme.selection().mode === 'system'
      ? this.i18n.t('settings.schemeFollowSystem', { name })
      : name;
  });

  private readonly computedColors = computed(() => {
    this.settings();
    this.theme.applied();
    return getComputedStyle(document.documentElement);
  });

  ngOnInit(): void {
    this.dialog().nativeElement.showModal();
    void this.loadKept();
  }

  /** Spools kept after their tab closed (prompt 016), in the cache folder until deleted here. */
  protected readonly kept = signal<{ count: number; bytes: number } | null>(null);
  protected readonly keptSize = computed(() => formatBytes(this.kept()?.bytes ?? 0));

  private async loadKept(): Promise<void> {
    try {
      this.kept.set(await this.api.keptSpools());
    } catch {
      this.kept.set(null);
    }
  }

  protected async deleteKept(): Promise<void> {
    try {
      await this.api.deleteKeptSpools();
    } catch (e) {
      this.sessions.showError(toAppError(e));
    }
    await this.loadKept();
  }

  protected languageOptionLabel(option: LanguageOption): string {
    if (option.code !== 'system') return option.nativeLabel;
    const resolved = resolveLocale('system');
    const name = this.i18n.options.find((o) => o.code === resolved)?.nativeLabel ?? resolved;
    return this.i18n.t('settings.languageSystem', { lang: name });
  }

  protected setLanguage(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isLanguageSetting(value)) this.i18n.setLanguage(value);
  }

  protected colorTokenLabel(token: string): string {
    return this.i18n.t(`colorToken.${token}` as TranslationKey);
  }

  protected setFont(event: Event): void {
    this.settingsService.update({ fontSize: Number((event.target as HTMLInputElement).value) });
  }

  protected setCheck(
    key: 'showLineNumbers' | 'showOverviewRuler' | 'showTimeline',
    event: Event,
  ): void {
    this.settingsService.update({ [key]: (event.target as HTMLInputElement).checked });
  }

  protected setUpdateCheck(event: Event): void {
    const checkAtStart = (event.target as HTMLInputElement).checked;
    this.settingsService.update({ update: { ...this.settings().update, checkAtStart } });
  }

  /** Prompt 016: total size of a spool; the backend takes it when the next source opens. */
  protected setSpoolLimit(event: Event): void {
    const mb = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(mb)) this.settingsService.update({ spoolLimitMb: mb });
  }

  protected setKeep(event: Event): void {
    const keep = (event.target as HTMLInputElement).checked;
    this.settingsService.update({ keepOnRotate: keep });
    // One call per file, also when its tab closed and only filter tabs are left (prompt 013).
    for (const id of new Set(this.sessions.sessions().map((s) => s.sessionId))) {
      // A failure (a tab closed just now, a newer click came first) leaves nothing to put right.
      void this.api.setKeepOnRotate(id, keep).catch(() => undefined);
    }
  }

  protected colorOf(token: string): string {
    return this.computedColors().getPropertyValue(`--${token}`).trim() || '#000000';
  }

  protected setColor(token: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.settingsService.update({
      colorOverrides: { ...this.settings().colorOverrides, [token]: value },
    });
  }

  protected resetColors(): void {
    this.settingsService.update({ colorOverrides: {} });
  }

  protected editProfile(profile: Profile): void {
    this.profileError.set(null);
    this.draft.set({
      id: profile.id,
      name: profile.name,
      pattern: profile.patterns[0] ?? '',
      mapping: formatMapping(profile.mapping),
      layouts: (profile.layouts ?? []).join('\n'),
    });
    this.preview.set(null);
  }

  protected adoptInference(layout: string): void {
    const fileName = this.sessions.active()?.fileName ?? '';
    this.profileError.set(null);
    this.preview.set(null);
    this.draft.set({ id: '', mapping: '', ...draftFromInference(layout, fileName) });
  }

  /** Shows how the backend splits the sample line; its error message if the profile is broken. */
  protected async testLayout(
    name: string,
    pattern: string,
    mappingText: string,
    layoutsText: string,
    line: string,
  ): Promise<void> {
    const parsed = parseMapping(mappingText);
    if ('error' in parsed) {
      this.profileError.set(parsed.error);
      return;
    }
    const profile: Profile = {
      id: 'preview',
      name: name.trim() || this.i18n.t('settings.profileFallbackName'),
      patterns: pattern.trim() ? [pattern] : [],
      mapping: parsed.mapping,
      layouts: parseLayouts(layoutsText),
    };
    try {
      const result = await this.api.previewFields(profile, line);
      this.profileError.set(null);
      this.preview.set({
        matched: result.matched,
        fields: result.columns
          .map((column, i) => {
            const [start, end] = result.fields[i] ?? [0, 0];
            return { label: column.label, value: line.slice(start, end) };
          })
          .filter((f) => f.value.length > 0),
      });
    } catch (e) {
      this.preview.set(null);
      this.profileError.set(describeError(toAppError(e)));
    }
  }

  /** Changes of the profile list one after the other: each builds on the list the one before stored. */
  private readonly profileChange = serial();

  protected async deleteProfile(id: string): Promise<void> {
    await this.profileChange(() =>
      this.storeProfiles(this.settings().customProfiles.filter((p) => p.id !== id)),
    );
  }

  protected async saveProfile(
    name: string,
    pattern: string,
    mappingText: string,
    layoutsText: string,
  ): Promise<void> {
    const layouts = parseLayouts(layoutsText);
    if (!name.trim() || (!pattern.trim() && layouts.length === 0)) {
      this.profileError.set(this.i18n.t('settings.profileRequiredError'));
      return;
    }
    const parsed = parseMapping(mappingText);
    if ('error' in parsed) {
      this.profileError.set(parsed.error);
      return;
    }
    const editedId = this.draft().id;
    const stored = await this.profileChange(() => {
      const custom = this.settings().customProfiles;
      const id = editedId || newProfileId(custom);
      const profile: Profile = {
        id,
        name: name.trim(),
        patterns: pattern.trim() ? [pattern] : [],
        mapping: parsed.mapping,
        layouts,
      };
      return this.storeProfiles(
        editedId ? custom.map((p) => (p.id === id ? profile : p)) : [...custom, profile],
      );
    });
    if (stored) {
      this.draft.set({ id: '', name: '', pattern: '', mapping: '', layouts: '' });
      this.preview.set(null);
    }
  }

  /** The backend validates first; only what it accepts is kept. */
  private async storeProfiles(profiles: Profile[]): Promise<boolean> {
    try {
      await this.api.setCustomProfiles(profiles);
      this.settingsService.update({ customProfiles: profiles });
      this.sessions.profiles.set(await this.api.listProfiles());
      this.profileError.set(null);
      return true;
    } catch (e) {
      // A newer list came first: that one is stored.
      this.profileError.set(isSuperseded(e) ? null : describeError(toAppError(e)));
      return false;
    }
  }
}
