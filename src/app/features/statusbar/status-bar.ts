import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { formatBytes, formatCount } from '../../shared/format';
import { LogSessionService } from '../sessions/log-session.service';
import { statusPill } from './status-pill';
import { formatSummary, partlyRecognised } from '../sessions/format-logic';
import { lateLines, sourceProblems } from '../merge/merge-logic';
import { countConditions } from '../sessions/filter-tree';
import { hintText } from '../fields/fields-logic';
import { ExportService } from '../export/export.service';
import { progressText } from '../export/export-logic';
import { sourceCounters, sourcePill } from '../sources/source-logic';
import { McpBadgeComponent } from '../mcp/mcp-badge';
import { McpService } from '../mcp/mcp.service';
import { UpdateService } from '../update/update.service';

@Component({
  selector: 'app-status-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [McpBadgeComponent],
  template: `
    @if (session(); as s) {
      <span class="pill" [class]="'pill ' + pill().cls" role="status">
        <span class="dot"></span>{{ pill().label }}
      </span>
      @if (s.isMerge) {
        <span class="path" [title]="s.title"
          ><bdi>{{ sourceNames() }}</bdi></span
        >
        @for (problem of sourceProblems(); track problem) {
          <span class="stale">{{ problem }}</span>
        }
      } @else if (s.source; as src) {
        <!-- Prompt 016: state and counters of the source; the spool's path in the tooltip. -->
        @if (sourceState(); as state) {
          <span class="pill" [class]="'pill ' + state.cls" role="status">
            <span class="dot"></span>{{ state.label }}
          </span>
        }
        <span class="path" [title]="i18n.t('status.spoolPath', { path: s.path })"
          ><bdi>{{ src.label }}</bdi></span
        >
        @if (counters(); as text) {
          <span [title]="counterTitle()">{{ text }}</span>
        }
        @if (s.update().sourceStatus?.spoolError; as problem) {
          <span class="stale" role="alert">{{
            i18n.t('status.spoolPath', { path: problem })
          }}</span>
        }
        <label class="keep" [title]="i18n.t('status.keepSpoolTitle')">
          <input
            type="checkbox"
            [checked]="s.keepSpool()"
            (change)="sessions.setSpoolKeep(s, $any($event.target).checked)"
          />
          {{ i18n.t('status.keepSpool') }}
        </label>
        <button
          type="button"
          class="link"
          [title]="
            src.kind === 'syslog'
              ? i18n.t('status.saveReceivedTitle')
              : i18n.t('status.saveReadTitle')
          "
          (click)="sessions.exportRequest.set(s)"
        >
          {{ i18n.t('status.saveAs') }}
        </button>
      } @else {
        <span class="path" [title]="s.path"
          ><bdi>{{ s.path }}</bdi></span
        >
      }
      @if (s.update().frozenStale) {
        <span class="stale">{{ i18n.t('status.frozenStaleTitle') }}</span>
      }
      <span class="spring"></span>
      @if (s.fieldHint(); as found) {
        <button
          type="button"
          class="link hint"
          [title]="i18n.t('status.fieldHintsTitle')"
          (click)="openFields()"
        >
          {{ hintText(found.length) }}
        </button>
      }
      @if (partly()) {
        <span class="stale" [title]="formatTitle()">{{ i18n.t('status.partialFormat') }}</span>
      }
      @if (pending(); as bytes) {
        <span [title]="i18n.t('status.pendingBytesTitle')">{{
          i18n.t('status.pendingBytes', { bytes })
        }}</span>
      }
      @if (late(); as count) {
        <span class="late" [title]="i18n.t('status.lateLinesTitle')">
          {{ i18n.t('status.lateLines', { count }) }}
          <button type="button" class="link" (click)="resort()">
            {{ i18n.t('status.resort') }}
          </button>
        </span>
      }
      @if (s.treeError(); as error) {
        <span class="stale" role="alert" [title]="error.message">{{
          i18n.t('status.invalidCondition')
        }}</span>
      }
      @if (s.update().filterPending) {
        <span>{{
          i18n.t('status.filterProgress', { percent: percent(s.update().filterProgress) })
        }}</span>
      }
      <span [title]="i18n.t('status.encodingTitle')">{{ encodingLabel() }}</span>
      <span>{{ size() }}</span>
      <span>{{ lines() }}</span>
    } @else {
      <span class="path">{{ i18n.t('status.noFileOpen') }}</span>
      <span class="spring"></span>
    }
    <!-- Prompt 015: running exports with „Abbrechen“, and short messages (export done, workspace saved). -->
    @for (job of exports.jobs(); track job.jobId) {
      <span class="export" role="status" [title]="job.progress.path">
        {{ progressText(job.progress) }} ·
        <button type="button" class="link" (click)="exports.cancel(job.jobId)">
          {{ i18n.t('common.cancel') }}
        </button>
      </span>
    }
    @if (sessions.notice(); as notice) {
      <span class="notice" role="status">{{ notice }}</span>
    }
    <!-- Update check: a newer release, opened in the browser or dismissed for this version. -->
    @if (update.available(); as version) {
      <span class="update" role="status">
        <button
          type="button"
          class="link"
          [title]="i18n.t('update.openReleasePageTitle')"
          (click)="update.open()"
        >
          {{ i18n.t('update.availableShort', { version }) }}
        </button>
        <button
          type="button"
          class="link dismiss"
          [title]="i18n.t('update.dismissTitle')"
          [attr.aria-label]="i18n.t('update.dismissAria')"
          (click)="update.dismiss()"
        >
          ×
        </button>
      </span>
    }
    <!-- Prompt 022: AI control – connections, history, hide a tab, disconnect. -->
    @if (mcp.visible()) {
      @defer (on immediate) {
        <app-mcp-badge />
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 14px;
      height: 26px;
      padding: 0 10px;
      background: var(--bg-panel);
      border-top: 1px solid var(--border);
      color: var(--text-dim);
      font-size: 11.5px;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .path {
      overflow: hidden;
      text-overflow: ellipsis;
      direction: rtl;
      text-align: left;
      min-width: 60px;
    }
    .spring {
      flex: 1;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--text);
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--text-dim);
    }
    .live .dot {
      background: var(--ok);
      animation: pulse 1.6s ease-in-out infinite;
    }
    .warn .dot {
      background: var(--lv-warn-fg);
    }
    .bad .dot {
      background: var(--danger);
    }
    .loading .dot,
    .frozen .dot {
      background: var(--accent);
    }
    .stale,
    .late {
      color: var(--lv-warn-fg);
    }
    .notice,
    .export {
      color: var(--text);
    }
    .keep {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .keep input {
      margin: 0;
    }
    .link {
      padding: 0 2px;
      color: var(--accent);
      text-decoration: underline;
      font-size: inherit;
    }
    .dismiss {
      text-decoration: none;
    }
    @keyframes pulse {
      50% {
        opacity: 0.35;
      }
    }
  `,
})
export class StatusBarComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly sessions = inject(LogSessionService);
  protected readonly exports = inject(ExportService);
  protected readonly mcp = inject(McpService);
  protected readonly update = inject(UpdateService);
  protected readonly progressText = progressText;
  protected readonly session = this.sessions.active;

  protected readonly pill = computed(() => {
    const session = this.session();
    if (!session) return { label: '', cls: '' };
    return statusPill(session.status(), session.frozen(), session.follow());
  });

  /** Prompt 016: state of the source of the tab, in words. */
  protected readonly sourceState = computed(() => {
    const status = this.session()?.update().sourceStatus;
    return status ? sourcePill(status.state) : null;
  });
  protected readonly counters = computed(() => {
    const session = this.session();
    const status = session?.update().sourceStatus;
    return status ? sourceCounters(status, session?.source?.kind ?? 'syslog') : '';
  });
  protected readonly counterTitle = computed(() =>
    this.session()?.source?.kind === 'sftp'
      ? this.i18n.t('remote.counterTitle')
      : this.session()?.source?.kind === 'winevent'
        ? this.i18n.t('winevent.counterTitle')
        : this.session()?.source?.kind === 'database'
          ? this.i18n.t('db.counterTitle')
          : this.i18n.t('source.counterTitle'),
  );

  protected readonly partly = computed(() => partlyRecognised(this.session()?.columns() ?? null));
  protected readonly formatTitle = computed(
    () => formatSummary(this.session()?.columns() ?? null, this.sessions.profiles()) ?? '',
  );

  protected readonly pending = computed(() => {
    const bytes = this.session()?.update().pendingBytes ?? 0;
    return bytes > 0 ? formatBytes(bytes) : '';
  });

  protected readonly size = computed(() => formatBytes(this.session()?.update().fileSize ?? 0));

  protected readonly sourceNames = computed(
    () =>
      this.session()
        ?.sources.map((s) => s.fileName)
        .join(' + ') ?? '',
  );

  protected readonly sourceProblems = computed(() => {
    const session = this.session();
    return session?.isMerge ? sourceProblems(session.sources, session.update().sources ?? []) : [];
  });

  protected readonly late = computed(() => {
    const count = lateLines(this.session()?.update().sources ?? []);
    return count > 0 ? formatCount(count) : '';
  });

  protected readonly hintText = hintText;

  /** Prompt 011: the suggestions found on opening, in the dialog „Felder“. */
  protected openFields(): void {
    const session = this.session();
    if (session) this.sessions.openFields(session);
  }

  protected resort(): void {
    const session = this.session();
    if (session) void this.sessions.resort(session);
  }

  protected readonly encodingLabel = computed(() => {
    if (this.session()?.isMerge) return this.i18n.t('status.encodingMixed');
    const encoding = this.session()?.update().encoding;
    const labels: Record<string, string> = {
      utf8: 'UTF-8',
      utf16Le: 'UTF-16 LE',
      utf16Be: 'UTF-16 BE',
      latin1: 'Latin-1',
    };
    return encoding ? (labels[encoding] ?? encoding) : '';
  });

  protected readonly lines = computed(() => {
    const update = this.session()?.update();
    if (!update) return '';
    const total = formatCount(update.totalLines);
    const lines =
      update.filteredLines === update.totalLines
        ? this.i18n.plural('status.totalLines', update.totalLines, { total })
        : this.i18n.t('status.filteredLines', {
            filtered: formatCount(update.filteredLines),
            total,
          });
    // Prompt 010: how many conditions of the tree take part.
    const conditions = countConditions(this.session()?.filterTree() ?? null);
    if (!conditions) return lines;
    return this.i18n.plural('status.conditionsPrefix', conditions, { lines });
  });

  protected percent(progress: number): string {
    return `${Math.round(progress * 100)} %`;
  }
}
