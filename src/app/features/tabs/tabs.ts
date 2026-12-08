import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { SessionMarksComponent } from '../../shared/session-marks';
import { LogSessionService } from '../sessions/log-session.service';
import { WorkspaceService } from '../workspace/workspace.service';
import { ActionService } from '../../core/actions/action.service';
import { McpService } from '../mcp/mcp.service';

@Component({
  selector: 'app-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SessionMarksComponent],
  template: `
    <div class="tabs" role="tablist" [attr.aria-label]="i18n.t('tabs.openFilesAria')">
      @for (session of sessions.sessions(); track session.id) {
        <div
          class="tab"
          [class.active]="session.id === sessions.activeId()"
          [class.view]="session.viewId !== 0"
        >
          <button
            type="button"
            class="title"
            role="tab"
            [attr.aria-selected]="session.id === sessions.activeId()"
            [title]="session.tabTitle()"
            (click)="sessions.activate(session.id)"
          >
            @if (session.viewId !== 0) {
              <!-- A filter tab (prompt 013): it filters the tab to its left further. -->
              <span class="chain" aria-hidden="true">↳</span>
            }
            @if (session.isSource && session.viewId === 0) {
              @if (session.source?.kind === 'winevent') {
                <!-- Prompt 018: a Windows event log channel, read into a spool. -->
                <span
                  class="src"
                  role="img"
                  [attr.aria-label]="i18n.t('tabs.wineventSr')"
                  [title]="i18n.t('tabs.wineventTitle')"
                  >⊞</span
                >
              } @else if (session.source?.kind === 'database') {
                <!-- Prompt 019: a query on a database table, polled into a spool. -->
                <span
                  class="src"
                  role="img"
                  [attr.aria-label]="i18n.t('tabs.dbSr')"
                  [title]="i18n.t('tabs.dbTitle')"
                  >⛁</span
                >
              } @else if (session.source?.kind === 'sftp') {
                <!-- Prompt 017: a file on a server, pulled over SFTP into a spool. -->
                <span
                  class="src"
                  role="img"
                  [attr.aria-label]="i18n.t('tabs.remoteSr')"
                  [title]="i18n.t('tabs.remoteTitle')"
                  >⇅</span
                >
              } @else {
                <!-- A source without a file (prompt 016): received, not read from a file. -->
                <span
                  class="src"
                  role="img"
                  [attr.aria-label]="i18n.t('tabs.sourceSr')"
                  [title]="i18n.t('tabs.sourceTitle')"
                  >⇣</span
                >
              }
            }
            <app-session-marks [session]="session" />
            @if (mcp.isHidden(session)) {
              <!-- Prompt 022: hidden from AI control. -->
              <span
                class="ai-hidden"
                role="img"
                [attr.aria-label]="i18n.t('tabs.hiddenFromAiSr')"
                [title]="i18n.t('tabs.hiddenFromAiTitle')"
                >⊘</span
              >
            }
            {{ session.tabLabel() }}
          </button>
          <button
            type="button"
            class="close"
            [attr.aria-label]="i18n.t('tabs.closeTabAria', { label: session.tabLabel() })"
            [title]="i18n.t('common.close') + actions.hint('CLOSE_TAB')"
            (click)="sessions.close(session.id)"
          >
            ×
          </button>
        </div>
      }
    </div>
    <button
      type="button"
      class="open"
      [title]="i18n.t('tabs.openFileTitle') + actions.hint('OPEN_FILE')"
      (click)="openFile.emit()"
    >
      ＋
    </button>
    <button
      type="button"
      class="open"
      [title]="i18n.t('tabs.openPathTitle') + actions.hint('OPEN_PATH')"
      (click)="openPath.emit()"
    >
      {{ i18n.t('tabs.pathButton') }}
    </button>
    <button
      type="button"
      class="open"
      [title]="i18n.t('tabs.mergeTitle') + actions.hint('MERGE_FILES')"
      (click)="merge.emit()"
    >
      {{ i18n.t('tabs.mergeButton') }}
    </button>
    <button
      type="button"
      class="open"
      [title]="i18n.t('tabs.sourceButtonTitle') + actions.hint('OPEN_SOURCE')"
      (click)="openSource.emit()"
    >
      {{ i18n.t('tabs.sourceButton') }}
    </button>
    <button
      type="button"
      class="open"
      [title]="i18n.t('tabs.remoteButtonTitle') + actions.hint('OPEN_REMOTE')"
      (click)="openRemote.emit()"
    >
      {{ i18n.t('tabs.remoteButton') }}
    </button>
    @if (sessions.sessions().length) {
      <button
        type="button"
        class="open workspace-save"
        [title]="i18n.t('tabs.saveWorkspaceTitle')"
        [disabled]="workspace.busy()"
        (click)="workspace.save()"
      >
        {{ i18n.t('tabs.saveWorkspaceButton') }}
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: stretch;
      height: 32px;
      background: var(--bg-app);
      border-bottom: 1px solid var(--border);
      font-size: 12px;
    }
    .tabs {
      display: flex;
      min-width: 0;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .tab {
      display: flex;
      align-items: center;
      flex: none;
      max-width: 240px;
      border-right: 1px solid var(--border);
      color: var(--text-dim);
    }
    .tab.view {
      max-width: 300px;
      border-left: 1px dashed var(--text-dim);
    }
    .chain {
      color: var(--text-dim);
    }
    .src {
      color: var(--accent);
    }
    .ai-hidden {
      color: var(--text-dim);
    }
    .tab.active {
      background: var(--bg-panel);
      color: var(--text);
      box-shadow: inset 0 2px 0 var(--accent);
    }
    .title {
      display: flex;
      align-items: center;
      gap: 6px;
      height: 100%;
      min-width: 0;
      border-radius: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .close {
      padding: 0 6px;
      margin-right: 4px;
      color: var(--text-dim);
    }
    .open {
      flex: none;
      border-radius: 0;
      padding: 0 12px;
    }
  `,
})
export class TabsComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly sessions = inject(LogSessionService);
  protected readonly workspace = inject(WorkspaceService);
  protected readonly actions = inject(ActionService);
  protected readonly mcp = inject(McpService);
  readonly openFile = output<void>();
  readonly openPath = output<void>();
  readonly merge = output<void>();
  readonly openSource = output<void>();
  readonly openRemote = output<void>();
}
