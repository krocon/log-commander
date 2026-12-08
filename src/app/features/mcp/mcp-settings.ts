import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { describeError, toAppError } from '../../core/errors/app-error';
import { tr, trPlural } from '../../core/i18n/i18n';
import { McpApi } from '../../core/mcp/mcp-api';
import { McpSettings } from '../../core/settings/settings.models';
import { SettingsService } from '../../core/settings/settings.service';
import { McpService } from './mcp.service';
import { claudeCodeLine, desktopConfig, probeText } from './mcp-texts';

/**
 * Section „KI-Steuerung (MCP)“ of the settings (prompt 022): on/off, masking, asking, how to connect Claude Code,
 * Claude Desktop or Cursor, and a connection test that starts the sidecar like a client does.
 */
@Component({
  selector: 'app-mcp-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h3>{{ tr('mcp.settingsHeading') }}</h3>
      <label class="check">
        <input type="checkbox" [checked]="mcp().enabled" (change)="set('enabled', $event)" />
        {{ tr('mcp.settingsEnable') }}
      </label>
      <p class="hint">{{ tr('mcp.settingsHint') }}</p>
      <label class="check">
        <input
          type="checkbox"
          [checked]="mcp().maskSecrets"
          (change)="set('maskSecrets', $event)"
        />
        {{ tr('mcp.settingsMaskSecrets') }}
      </label>
      <label class="check">
        <input
          type="checkbox"
          [checked]="mcp().skipConfirm"
          (change)="set('skipConfirm', $event)"
        />
        {{ tr('mcp.settingsSkipConfirm') }}
      </label>
      @if (mcp().enabled) {
        <p class="state" role="status">{{ state() }}</p>
        @if (sidecar(); as path) {
          <label>
            {{ tr('mcp.claudeCodeLabel') }}
            <span class="copy">
              <input
                type="text"
                readonly
                [value]="codeLine()"
                (focus)="$any($event.target).select()"
              />
              <button type="button" (click)="copy(codeLine())">{{ tr('common.copy') }}</button>
            </span>
          </label>
          <label>
            <span
              >{{ tr('mcp.desktopConfigBefore') }}<code>mcpServers</code
              >{{ tr('mcp.desktopConfigAfter') }}</span
            >
            <span class="copy">
              <textarea
                readonly
                rows="5"
                [value]="desktop()"
                (focus)="$any($event.target).select()"
              ></textarea>
              <button type="button" (click)="copy(desktop())">{{ tr('common.copy') }}</button>
            </span>
          </label>
          <p class="test">
            <button type="button" [disabled]="testing()" (click)="test()">
              {{ tr('mcp.testConnection') }}
            </button>
            @if (testResult(); as r) {
              <span role="status" [class.bad]="!r.ok">{{ r.text }}</span>
            }
          </p>
        } @else {
          <p class="bad" role="status">
            {{ tr('mcp.sidecarMissingBefore') }}<code>log-commander-mcp</code
            >{{ tr('mcp.sidecarMissingAfter') }}
            @if (mcpService.info()?.debug) {
              {{ tr('mcp.sidecarDevBefore') }}<code>cargo build -p lc-mcp</code
              >{{ tr('mcp.sidecarDevMiddle') }}<code>src-tauri</code>.
            }
          </p>
        }
      }
    </section>
  `,
  styles: `
    section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    h3 {
      margin: 0;
      font-size: 13px;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    label.check {
      flex-direction: row;
      align-items: center;
      gap: 6px;
    }
    .hint,
    .state {
      margin: 0;
      color: var(--text-dim);
      font-size: 12px;
    }
    .copy {
      display: flex;
      gap: 6px;
      align-items: flex-start;
    }
    .copy input,
    .copy textarea {
      flex: 1;
      min-width: 0;
      font-family: var(--font-mono, monospace);
      font-size: 11.5px;
      resize: none;
    }
    .test {
      display: flex;
      gap: 8px;
      align-items: center;
      margin: 0;
    }
    .bad {
      color: var(--danger);
    }
  `,
})
export class McpSettingsComponent {
  protected readonly tr = tr;
  private readonly settings = inject(SettingsService);
  private readonly api = inject(McpApi);
  protected readonly mcpService = inject(McpService);
  protected readonly mcp = computed(() => this.settings.settings().mcp);
  protected readonly sidecar = computed(() => this.mcpService.info()?.sidecar ?? null);
  private readonly windows = /Win/i.test(globalThis.navigator?.userAgent ?? '');
  protected readonly codeLine = computed(() => claudeCodeLine(this.sidecar() ?? '', this.windows));
  protected readonly desktop = computed(() => desktopConfig(this.sidecar() ?? ''));
  protected readonly state = computed(() => {
    const n = this.mcpService.info()?.connections ?? 0;
    return n === 0 ? tr('mcp.stateNone') : trPlural('mcp.stateConnected', n);
  });
  protected readonly testing = signal(false);
  protected readonly testResult = signal<{ ok: boolean; text: string } | null>(null);

  protected set(key: keyof McpSettings, event: Event): void {
    const value = (event.target as HTMLInputElement).checked;
    this.settings.update({ mcp: { ...this.mcp(), [key]: value } });
  }

  protected async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.testResult.set({ ok: true, text: tr('mcp.copiedClipboard') });
    } catch {
      this.testResult.set({
        ok: false,
        text: tr('mcp.copyFailed'),
      });
    }
  }

  protected async test(): Promise<void> {
    this.testing.set(true);
    this.testResult.set(null);
    try {
      const p = await this.api.probe();
      this.testResult.set({ ok: p.ok, text: probeText(p) });
    } catch (e) {
      this.testResult.set({ ok: false, text: describeError(toAppError(e)) });
    } finally {
      this.testing.set(false);
    }
  }
}
