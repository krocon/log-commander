import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { LEVELS, Level, SearchMode } from '../../core/log/log.models';
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from '../../core/settings/settings.models';
import { ThemeService } from '../../core/theme/theme.service';
import { SettingsService } from '../../core/settings/settings.service';
import { formatCount } from '../../shared/format';
import {
  ALL_LEVELS,
  levelAndSevere,
  onlyLevel,
  sameLevels,
  toggleLevel,
} from '../sessions/filter-logic';
import { LogSessionService } from '../sessions/log-session.service';
import { formatSummary } from '../sessions/format-logic';
import { columnsActive, columnsAvailable } from '../log-table/columns-logic';
import { SidebarState } from '../sidebar/sidebar-state';
import { ActionService } from '../../core/actions/action.service';
import { isVisible, onlySource, sourceColor, toggleSource } from '../merge/merge-logic';

const SEARCH_DEBOUNCE_MS = 200;

@Component({
  selector: 'app-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let s = session();
    <div class="group" [hidden]="!s">
      <button
        type="button"
        class="sidebar-toggle"
        aria-controls="sidebar"
        [attr.aria-pressed]="sidebar.shown()"
        [title]="
          (sidebar.shown() ? i18n.t('toolbar.hideSidebar') : i18n.t('toolbar.showSidebar')) +
          actions.hint('TOGGLE_SIDEBAR')
        "
        (click)="sidebar.toggle()"
      >
        {{ i18n.t('toolbar.sidebarButton') }}
      </button>
      <button
        type="button"
        class="freeze"
        [disabled]="!s?.canFreeze()"
        [attr.aria-pressed]="s?.frozen() ?? false"
        [title]="s?.frozen() ? i18n.t('toolbar.resumeTitle') : i18n.t('toolbar.freezeTitle')"
        (click)="toggleFreeze()"
      >
        {{ s?.frozen() ? i18n.t('toolbar.resumeButton') : i18n.t('toolbar.freezeButton') }}
      </button>
      <button
        type="button"
        class="columns"
        [disabled]="!columnsAvailable()"
        [attr.aria-pressed]="columnsOn()"
        [title]="
          !columnsAvailable()
            ? i18n.t('toolbar.columnsUnavailable')
            : columnsOn()
              ? i18n.t('toolbar.rawViewTitle')
              : i18n.t('toolbar.columnsViewTitle')
        "
        (click)="toggleColumns()"
      >
        {{ i18n.t('toolbar.columnsButton') }}
      </button>
      <button
        type="button"
        class="fields-button"
        aria-haspopup="dialog"
        [disabled]="!s"
        [title]="i18n.t('toolbar.fieldsTitle')"
        (click)="openFields()"
      >
        {{ i18n.t('toolbar.fieldsButton') }}
      </button>
      <button
        type="button"
        class="detail-toggle"
        aria-controls="detail-panel"
        [attr.aria-pressed]="settings().detailVisible"
        [title]="
          settings().detailVisible ? i18n.t('toolbar.hideDetail') : i18n.t('toolbar.showDetail')
        "
        (click)="toggleDetail()"
      >
        {{ i18n.t('toolbar.detailButton') }}
      </button>
      <button
        type="button"
        class="timeline-toggle"
        aria-controls="timeline"
        [attr.aria-pressed]="settings().showTimeline"
        [title]="
          settings().showTimeline ? i18n.t('toolbar.hideTimeline') : i18n.t('toolbar.showTimeline')
        "
        (click)="toggleTimeline()"
      >
        {{ i18n.t('toolbar.timelineButton') }}
      </button>
      <button
        type="button"
        class="dashboard-toggle"
        [disabled]="!s"
        [attr.aria-pressed]="s?.mode() === 'dashboard'"
        [title]="
          (s?.mode() === 'dashboard'
            ? i18n.t('toolbar.backToLog')
            : i18n.t('toolbar.dashboardTitle')) + actions.hint('TOGGLE_DASHBOARD')
        "
        (click)="s && sessions.toggleDashboard(s)"
      >
        {{ i18n.t('toolbar.dashboardButton') }}
      </button>
      <button
        type="button"
        class="export-button"
        aria-haspopup="dialog"
        [disabled]="!s"
        [title]="i18n.t('toolbar.exportTitle') + actions.hint('EXPORT')"
        (click)="s && sessions.exportRequest.set(s)"
      >
        {{ i18n.t('toolbar.exportButton') }}
      </button>
    </div>
    <div
      class="group chips"
      role="group"
      [hidden]="!s"
      [attr.aria-label]="i18n.t('toolbar.levelsAria')"
    >
      @for (level of visibleLevels(); track level) {
        <button
          type="button"
          class="chip"
          [class]="'chip chip-' + level"
          [attr.aria-pressed]="s ? s.levels().has(level) : true"
          [disabled]="!s"
          [title]="i18n.t('toolbar.levelChipHint', { level })"
          (click)="onChip($event, level)"
          (dblclick)="onChipDouble(level)"
        >
          {{ level }} <span class="count">{{ count(level) }}</span>
        </button>
      }
    </div>
    @if (s?.isMerge) {
      <div
        class="group chips sources"
        role="group"
        [attr.aria-label]="i18n.t('toolbar.sourcesAria')"
      >
        @for (source of s!.sources; track source.index) {
          <button
            type="button"
            [class]="'chip src src-' + color(source.index)"
            [attr.aria-pressed]="sourceVisible(source.index)"
            [title]="i18n.t('toolbar.sourceChipHint', { name: source.path })"
            (click)="onSource($event, source.index)"
          >
            <span class="swatch" aria-hidden="true"></span>{{ s!.sourceLabels[source.index] }}
          </button>
        }
      </div>
    }
    <div class="group" role="group" [attr.aria-label]="i18n.t('toolbar.presetsAria')" [hidden]="!s">
      <button type="button" [disabled]="!s" [attr.aria-pressed]="isAll()" (click)="preset(null)">
        {{ i18n.t('common.all') }}
      </button>
      <button
        type="button"
        [disabled]="!s"
        [attr.aria-pressed]="isPreset('WARN')"
        (click)="preset('WARN')"
      >
        WARN+
      </button>
      <button
        type="button"
        [disabled]="!s"
        [attr.aria-pressed]="isPreset('ERROR')"
        (click)="preset('ERROR')"
      >
        ERROR+
      </button>
      <button
        type="button"
        class="filter-tab"
        [disabled]="!s || !!filterTabLimit()"
        [title]="
          filterTabLimit() ?? i18n.t('toolbar.openFilterTabTitle') + actions.hint('NEW_FILTER_TAB')
        "
        (click)="openFilterTab()"
      >
        {{ i18n.t('toolbar.openFilterTabButton') }}
      </button>
    </div>
    @if (s?.keptFilter()) {
      <div class="group">
        <button
          type="button"
          class="full-log"
          [title]="i18n.t('toolbar.backToFilterTitle') + actions.hint('TOGGLE_FULL_LOG')"
          (click)="toggleFullLog()"
        >
          {{ i18n.t('toolbar.backToFilterButton') }}
        </button>
      </div>
    } @else if (s?.filterActive() && s?.selection()) {
      <div class="group">
        <button
          type="button"
          class="full-log"
          [title]="i18n.t('toolbar.fullLogTitle') + actions.hint('TOGGLE_FULL_LOG')"
          (click)="toggleFullLog()"
        >
          {{ i18n.t('toolbar.fullLogButton') }}
        </button>
      </div>
    }
    <div class="group search" role="search" [hidden]="!s">
      <input
        #search
        type="search"
        data-action-field="search"
        [placeholder]="i18n.t('toolbar.searchPlaceholder') + actions.hint('FOCUS_SEARCH')"
        [attr.aria-label]="i18n.t('toolbar.searchAria')"
        [disabled]="!s"
        [class.invalid]="s?.searchError()"
        [title]="s?.searchError() ?? ''"
        [value]="s?.query()?.text ?? ''"
        (input)="onSearchInput(search.value)"
      />
      <button
        type="button"
        [title]="i18n.t('toolbar.regexTitle')"
        [disabled]="!s"
        [attr.aria-pressed]="s?.query()?.isRegex ?? false"
        (click)="toggleRegex()"
      >
        .*
      </button>
      <button
        type="button"
        [title]="i18n.t('toolbar.caseSensitiveTitle')"
        [disabled]="!s"
        [attr.aria-pressed]="s?.query()?.caseSensitive ?? false"
        (click)="toggleCase()"
      >
        Aa
      </button>
      <select
        [attr.aria-label]="i18n.t('toolbar.searchModeAria')"
        [disabled]="!s"
        [value]="s?.searchMode() ?? 'filter'"
        (change)="onMode($event)"
      >
        <option value="filter" [selected]="s?.searchMode() === 'filter'">
          {{ i18n.t('toolbar.modeFilter') }}
        </option>
        <option value="highlight" [selected]="s?.searchMode() === 'highlight'">
          {{ i18n.t('toolbar.modeHighlight') }}
        </option>
      </select>
      <button
        type="button"
        [title]="i18n.t('toolbar.prevMatch') + actions.hint('FIND_PREV')"
        [disabled]="!s"
        (click)="find(false)"
      >
        ▲
      </button>
      <button
        type="button"
        [title]="i18n.t('toolbar.nextMatch') + actions.hint('FIND_NEXT')"
        [disabled]="!s"
        (click)="find(true)"
      >
        ▼
      </button>
      @if (s?.findMessage(); as message) {
        <span class="find-message" role="status">{{ message }}</span>
      }
    </div>
    <div class="group end">
      <select
        [attr.aria-label]="i18n.t('toolbar.profileAria')"
        [hidden]="!s"
        [title]="s?.isMerge ? i18n.t('toolbar.mergeProfileTitle') : profileTitle()"
        [disabled]="!s || s.isMerge"
        (change)="onProfile($event)"
      >
        @for (profile of sessions.profiles(); track profile.id) {
          <option [value]="profile.id" [selected]="s?.update()?.profileId === profile.id">
            {{ profile.name }}
          </option>
        }
      </select>
      <button type="button" [title]="i18n.t('toolbar.fontSmaller')" (click)="changeFont(-1)">
        A−
      </button>
      <button type="button" [title]="i18n.t('toolbar.fontLarger')" (click)="changeFont(1)">
        A+
      </button>
      <button
        type="button"
        class="scheme icon-btn"
        [title]="
          i18n.t('toolbar.colorSchemeTitle', { name: themeLabel() }) + actions.hint('COLOR_SCHEME')
        "
        [attr.aria-label]="i18n.t('toolbar.colorSchemeTitle', { name: themeLabel() })"
        aria-haspopup="dialog"
        (click)="theme.pickerOpen.set(true)"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        class="icon-btn"
        [title]="i18n.t('toolbar.settingsTitle')"
        [attr.aria-label]="i18n.t('toolbar.settingsTitle')"
        (click)="openSettings.emit()"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3.2" />
          <path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
          />
        </svg>
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px 14px;
      padding: 6px 10px;
      background: var(--bg-panel);
      border-bottom: 1px solid var(--border);
      font-size: 12px;
    }
    .group {
      display: flex;
      align-items: center;
      gap: 3px;
    }
    .group[hidden],
    select[hidden] {
      display: none;
    }
    .search {
      flex: 1 1 430px;
      min-width: 0;
    }
    .search input {
      flex: 1;
      min-width: 110px;
    }
    .end {
      margin-left: auto;
    }
    .end select {
      max-width: 150px;
    }
    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 26px;
      padding: 0;
    }
    .icon-btn svg {
      display: block;
    }
    .chip {
      border: 1px solid var(--border);
      font-family: var(--font-mono);
      font-size: 11px;
      opacity: 0.55;
      background: transparent;
      color: var(--text-dim);
    }
    .chip[aria-pressed='true'] {
      opacity: 1;
      background: var(--bg-raised);
      color: var(--chip);
      border-color: var(--chip);
    }
    .chip:hover {
      background: var(--bg-hover);
    }
    .count {
      font-variant-numeric: tabular-nums;
      opacity: 0.85;
    }
    .chip.src {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      --chip: var(--text);
    }
    .chip.src[aria-pressed='true'] {
      border-color: var(--src);
    }
    .swatch {
      width: 8px;
      height: 8px;
      border-radius: 2px;
      background: var(--src);
    }
    .chip-UNKNOWN {
      --chip: var(--text-dim);
    }
    .chip-TRACE {
      --chip: var(--lv-trace-fg);
    }
    .chip-DEBUG {
      --chip: var(--lv-debug-fg);
    }
    .chip-INFO {
      --chip: var(--lv-info-badge);
    }
    .chip-WARN {
      --chip: var(--lv-warn-fg);
    }
    .chip-ERROR {
      --chip: var(--lv-error-fg);
    }
    .chip-FATAL {
      --chip: var(--lv-error-edge);
    }
    .sidebar-toggle,
    .full-log,
    .freeze,
    .columns,
    .fields-button,
    .detail-toggle {
      white-space: nowrap;
    }
    .find-message {
      color: var(--text-dim);
      white-space: nowrap;
    }
  `,
})
export class ToolbarComponent implements OnInit, OnDestroy {
  protected readonly i18n = inject(I18nService);
  protected readonly sessions = inject(LogSessionService);
  private readonly settingsService = inject(SettingsService);
  protected readonly theme = inject(ThemeService);
  protected readonly settings = this.settingsService.settings;
  protected readonly sidebar = inject(SidebarState);
  protected readonly actions = inject(ActionService);
  private offActions: () => void = () => undefined;

  readonly openSettings = output<void>();

  private readonly searchInput = viewChild.required<ElementRef<HTMLInputElement>>('search');
  protected readonly session = this.sessions.active;
  private debounce: ReturnType<typeof setTimeout> | null = null;

  /** Prompt 011: rules that take fields out of the message. */
  protected openFields(): void {
    const session = this.session();
    if (session) this.sessions.openFields(session);
  }

  /** UNKNOWN only takes up room where it occurs. */
  protected readonly visibleLevels = computed<Level[]>(() => {
    const update = this.session()?.update();
    return LEVELS.filter((l) => l !== 'UNKNOWN' || (update?.counts.UNKNOWN ?? 0) > 0);
  });

  /** The profile plus how well the detected format fits, e.g. „Log4j · 97 %“. */
  protected readonly profileTitle = computed(() => {
    const summary = formatSummary(this.session()?.columns() ?? null, this.sessions.profiles());
    return summary
      ? this.i18n.t('toolbar.profileTitleWithSummary', { summary })
      : this.i18n.t('toolbar.profileTitle');
  });

  protected readonly columnsAvailable = computed(() =>
    columnsAvailable(this.session()?.columns() ?? null),
  );
  /** Column view or raw view (prompt 009); a format without columns is always raw. */
  protected readonly columnsOn = computed(() =>
    columnsActive(this.settings().columnMode, this.session()?.columns() ?? null),
  );

  /** Prompt 020: the scheme on screen, „System“ while following it. */
  protected readonly themeLabel = computed(() => {
    const name = this.theme.active()?.name ?? '';
    return this.theme.selection().mode === 'system'
      ? this.i18n.t('toolbar.themeSystem', { name })
      : name;
  });

  protected readonly isAll = computed(() => {
    const levels = this.session()?.levels();
    return !!levels && sameLevels(levels, ALL_LEVELS);
  });

  constructor() {
    // The input shows the text of the tab that came to the front.
    effect(() => {
      const text = this.session()?.query().text ?? '';
      const input = this.searchInput().nativeElement;
      if (input.value !== text && !this.debounce) input.value = text;
    });
    // A filter from the sidebar wins over a search still being typed (prompt 005).
    effect(() => {
      const session = this.session();
      if (!session || session.presetRevision() === 0) return;
      untracked(() => {
        if (this.debounce) clearTimeout(this.debounce);
        this.debounce = null;
        this.searchInput().nativeElement.value = session.query().text;
      });
    });
  }

  ngOnInit(): void {
    // Prompt 021: the search field's keys are actions (FIND_* act only in the field).
    this.offActions = this.actions.registerAll({
      FOCUS_SEARCH: () => {
        this.searchInput().nativeElement.focus();
        this.searchInput().nativeElement.select();
      },
      FIND_NEXT: () => this.find(true),
      FIND_PREV: () => this.find(false),
      CLEAR_SEARCH: () => {
        const input = this.searchInput().nativeElement;
        input.value = '';
        this.onSearchInput('');
        input.blur();
      },
    });
  }

  ngOnDestroy(): void {
    this.offActions();
  }

  protected count(level: Level): string {
    return formatCount(this.session()?.update().counts[level] ?? 0);
  }

  protected isPreset(level: Level): boolean {
    const levels = this.session()?.levels();
    return !!levels && sameLevels(levels, levelAndSevere(level));
  }

  /** A double click also fires two clicks; it sets an absolute state afterwards, which wins. */
  protected onChip(event: MouseEvent, level: Level): void {
    const session = this.session();
    if (!session) return;
    const next = event.altKey ? onlyLevel(level) : toggleLevel(session.levels(), level);
    void this.sessions.setLevels(session, next);
  }

  protected color(index: number): number {
    return sourceColor(index);
  }

  protected sourceVisible(index: number): boolean {
    const session = this.session();
    return !session || isVisible(session.sourceMask(), index);
  }

  /** Like the level chips: a click switches the file, Alt-click shows only it. */
  protected onSource(event: MouseEvent, index: number): void {
    const session = this.session();
    if (!session) return;
    const count = session.sources.length;
    const mask = session.sourceMask();
    const next = event.altKey ? onlySource(mask, index, count) : toggleSource(mask, index, count);
    void this.sessions.setSources(session, next);
  }

  protected onChipDouble(level: Level): void {
    const session = this.session();
    if (session) void this.sessions.setLevels(session, levelAndSevere(level));
  }

  protected preset(level: Level | null): void {
    const session = this.session();
    if (session) {
      void this.sessions.setLevels(session, level ? levelAndSevere(level) : ALL_LEVELS);
    }
  }

  /** Why no further filter tab can open for the active file (prompt 013), or null. */
  protected readonly filterTabLimit = computed(() => {
    const session = this.session();
    return session ? this.sessions.filterTabLimit(session) : null;
  });

  /** The result of this tab as a new tab, to filter further there (prompt 013). */
  protected openFilterTab(): void {
    const session = this.session();
    if (session) void this.sessions.openFilterTab(session);
  }

  protected toggleFullLog(): void {
    const session = this.session();
    if (session) void this.sessions.toggleFullLog(session);
  }

  protected toggleFreeze(): void {
    const session = this.session();
    if (session) void this.sessions.toggleFreeze(session);
  }

  protected toggleTimeline(): void {
    this.settingsService.update({ showTimeline: !this.settings().showTimeline });
  }

  protected toggleDetail(): void {
    this.settingsService.update({ detailVisible: !this.settings().detailVisible });
  }

  protected toggleColumns(): void {
    if (!this.columnsAvailable()) return;
    this.settingsService.update({
      columnMode: this.settings().columnMode === 'columns' ? 'raw' : 'columns',
    });
  }

  protected onSearchInput(text: string): void {
    if (this.debounce) clearTimeout(this.debounce);
    const typedIn = this.session();
    const revision = typedIn?.presetRevision();
    this.debounce = setTimeout(() => {
      this.debounce = null;
      const session = this.session();
      // Another tab or a filter from the sidebar in the meantime: the typing belonged to before.
      if (!session || session !== typedIn || session.presetRevision() !== revision) return;
      void this.sessions.setQuery(session, { ...session.query(), text });
    }, SEARCH_DEBOUNCE_MS);
  }

  protected toggleRegex(): void {
    const session = this.session();
    if (session) {
      const query = session.query();
      void this.sessions.setQuery(session, { ...query, isRegex: !query.isRegex });
    }
  }

  protected toggleCase(): void {
    const session = this.session();
    if (session) {
      const query = session.query();
      void this.sessions.setQuery(session, { ...query, caseSensitive: !query.caseSensitive });
    }
  }

  protected onMode(event: Event): void {
    const session = this.session();
    if (session) {
      const mode = (event.target as HTMLSelectElement).value as SearchMode;
      void this.sessions.setSearchMode(session, mode);
    }
  }

  protected async find(forward: boolean): Promise<void> {
    const session = this.session();
    if (!session) return;
    // Enter right after typing: the search must not wait for the debounce.
    if (this.debounce) {
      clearTimeout(this.debounce);
      this.debounce = null;
      const text = this.searchInput().nativeElement.value;
      await this.sessions.setQuery(session, { ...session.query(), text });
    }
    await this.sessions.find(session, forward);
  }

  protected onProfile(event: Event): void {
    const session = this.session();
    if (session) void this.sessions.setProfile(session, (event.target as HTMLSelectElement).value);
  }

  protected changeFont(step: number): void {
    const fontSize = Math.min(
      MAX_FONT_SIZE,
      Math.max(MIN_FONT_SIZE, this.settings().fontSize + step),
    );
    this.settingsService.update({ fontSize });
  }
}
