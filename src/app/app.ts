import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { getMatches } from '@tauri-apps/plugin-cli';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { DEFAULT_SETTINGS } from './core/settings/settings.models';
import { SettingsService } from './core/settings/settings.service';
import { DashboardComponent } from './features/dashboard/dashboard';
import { ExportDialogComponent } from './features/export/export-dialog';
import { NoteDialogComponent } from './features/notes/note-dialog';
import { WorkspaceDialogComponent } from './features/workspace/workspace-dialog';
import { WorkspaceService } from './features/workspace/workspace.service';
import { DetailPanelComponent } from './features/detail/detail-panel';
import { FieldsDialogComponent } from './features/fields/fields-dialog';
import { PANEL_MIN, panelHeight, panelMax } from './features/detail/detail-logic';
import { LogTableViewComponent } from './features/log-table/log-table-view';
import { OverviewRulerComponent } from './features/log-table/overview-ruler';
import { MergeDialogComponent } from './features/merge/merge-dialog';
import { OpenPathDialogComponent } from './features/open-path/open-path-dialog';
import { LogSessionService } from './features/sessions/log-session.service';
import { SettingsDialogComponent } from './features/settings/settings-dialog';
import { SidebarComponent } from './features/sidebar/sidebar';
import { SourceDialogComponent } from './features/sources/source-dialog';
import { RemoteDialogComponent } from './features/remote/remote-dialog';
import { WinEventDialogComponent } from './features/winevent/winevent-dialog';
import { DatabaseDialogComponent } from './features/database/database-dialog';
import { ThemePickerComponent } from './features/themes/theme-picker';
import { ThemeService } from './core/theme/theme.service';
import { SIDEBAR_MIN, sidebarMax, sidebarWidth } from './features/sidebar/sidebar-logic';
import { SidebarState } from './features/sidebar/sidebar-state';
import { StartScreenComponent } from './features/start/start-screen';
import { StatusBarComponent } from './features/statusbar/status-bar';
import { TabsComponent } from './features/tabs/tabs';
import { TimelineComponent } from './features/timeline/timeline';
import { ToolbarComponent } from './features/toolbar/toolbar';
import { SplitterComponent } from './shared/splitter';
import { ActionService } from './core/actions/action.service';
import type { ActionId } from './core/actions/action-catalog';
import { I18nService, isLanguageSetting } from './core/i18n/i18n.service';
import { ShortcutDialogComponent } from './features/shortcuts/shortcut-dialog';
import { SessionState } from './features/sessions/session-state';
import { UpdateService } from './features/update/update.service';
import { McpService } from './features/mcp/mcp.service';
import { McpProposalDialogComponent } from './features/mcp/mcp-proposal-dialog';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    McpProposalDialogComponent,
    DashboardComponent,
    DatabaseDialogComponent,
    DetailPanelComponent,
    ExportDialogComponent,
    FieldsDialogComponent,
    NoteDialogComponent,
    LogTableViewComponent,
    MergeDialogComponent,
    OpenPathDialogComponent,
    OverviewRulerComponent,
    SettingsDialogComponent,
    ShortcutDialogComponent,
    SidebarComponent,
    SourceDialogComponent,
    RemoteDialogComponent,
    WinEventDialogComponent,
    StartScreenComponent,
    SplitterComponent,
    StatusBarComponent,
    TabsComponent,
    ThemePickerComponent,
    TimelineComponent,
    ToolbarComponent,
    WorkspaceDialogComponent,
  ],
  template: `
    <app-tabs
      (openFile)="openFile()"
      (openPath)="pathDialogOpen.set(true)"
      (merge)="mergeDialogOpen.set(true)"
      (openSource)="openSource()"
      (openRemote)="openRemote()"
    />
    <app-toolbar (openSettings)="settingsOpen.set(true)" />
    @if (active(); as session) {
      <div #workspace class="main workspace">
        @if (sidebar.shown()) {
          <app-sidebar id="sidebar" [session]="session" [style.width.px]="sidebarW()" />
          <app-splitter
            orientation="vertical"
            pane="before"
            [label]="i18n.t('app.sidebarWidthLabel')"
            [title]="i18n.t('app.sidebarWidthTitle')"
            controls="sidebar"
            [size]="sidebarW()"
            [min]="sidebarMin"
            [max]="sidebarMaxW()"
            [defaultSize]="defaultSidebarWidth"
            (sizeChange)="dragWidth.set($event)"
            (sizeCommit)="commitWidth($event)"
          />
        }
        <div class="column">
          @let dash = session.mode() === 'dashboard';
          <div class="log-layer" [class.behind]="dash" [inert]="dash">
            @if (settings.settings().showTimeline) {
              <!-- Prompt 014: entries of the file over time, above the log. -->
              <app-timeline id="timeline" [session]="session" />
            }
            <div class="log-row">
              <app-log-table-view class="log" [session]="session" />
              @if (settings.settings().showOverviewRuler) {
                <app-overview-ruler [session]="session" />
              }
            </div>
            @if (panelH() > 0) {
              <app-splitter
                orientation="horizontal"
                pane="after"
                [label]="i18n.t('app.detailHeightLabel')"
                [title]="i18n.t('app.detailHeightTitle')"
                controls="detail-panel"
                [size]="panelH()"
                [min]="panelMin"
                [max]="panelMaxH()"
                [defaultSize]="defaultDetailHeight"
                (sizeChange)="dragHeight.set($event)"
                (sizeCommit)="commitHeight($event)"
              />
              <app-detail-panel
                id="detail-panel"
                [session]="session"
                [style.height.px]="panelH()"
              />
            }
          </div>
          @if (dash) {
            <!-- Prompt 012: over the log, which keeps running below; loaded on first use. -->
            @for (s of [session]; track s.id) {
              @defer (on immediate) {
                <app-dashboard class="dash-layer" [session]="s" />
              } @placeholder {
                <p class="dash-layer loading">{{ i18n.t('app.dashboardLoading') }}</p>
              }
            }
          }
        </div>
      </div>
    } @else {
      <app-start-screen
        class="main"
        (openWorkspace)="workspaceService.open()"
        (openFile)="openFile()"
        (openPath)="pathDialogOpen.set(true)"
        (merge)="mergeDialogOpen.set(true)"
        (openSource)="openSource()"
        (openRemote)="openRemote()"
      />
    }
    <app-status-bar />
    @if (sessions.error(); as error) {
      <div class="error" role="alert">
        <span>{{ error }}</span>
        <button
          type="button"
          [attr.aria-label]="i18n.t('app.closeAlert')"
          (click)="sessions.error.set(null)"
        >
          ×
        </button>
      </div>
    }
    @if (dropActive()) {
      <div class="drop" aria-hidden="true">
        <span>{{ i18n.t('app.dropFileHere') }}</span>
      </div>
    }
    <!-- Rarely used dialogs load on first use (keeps the initial bundle under its budget). -->
    @if (theme.pickerOpen()) {
      @defer (on immediate) {
        <app-theme-picker (closed)="theme.pickerOpen.set(false)" />
      }
    }
    @if (settingsOpen()) {
      @defer (on immediate) {
        <app-settings-dialog
          (closed)="settingsOpen.set(false)"
          (openShortcuts)="shortcutsOpen.set('edit')"
        />
      }
    }
    @if (shortcutsOpen(); as mode) {
      <!-- Prompt 021: view, record, remove and reset shortcuts. -->
      @defer (on immediate) {
        <app-shortcut-dialog [startMode]="mode" (closed)="shortcutsOpen.set(null)" />
      }
    }
    @if (pathDialogOpen()) {
      @defer (on immediate) {
        <app-open-path-dialog (closed)="pathDialogOpen.set(false)" />
      }
    }
    @if (mergeDialogOpen()) {
      @defer (on immediate) {
        <app-merge-dialog (closed)="mergeDialogOpen.set(false)" />
      }
    }
    @if (sessions.sourceRequest(); as request) {
      <!-- Prompt 016: a source without a file (syslog). -->
      @defer (on immediate) {
        <app-source-dialog [start]="request.config" (closed)="sessions.sourceRequest.set(null)" />
      }
    }
    @if (sessions.remoteRequest(); as request) {
      <!-- Prompt 017: a log file on a server over SSH/SFTP. -->
      @defer (on immediate) {
        <app-remote-dialog
          [start]="request.config"
          [startError]="request.error ?? null"
          (closed)="sessions.remoteRequest.set(null)"
        />
      }
    }
    @if (sessions.wineventRequest(); as request) {
      <!-- Prompt 018: Windows event logs, only on Windows. -->
      @defer (on immediate) {
        <app-winevent-dialog
          [start]="request.config"
          [startError]="request.error ?? null"
          (closed)="sessions.wineventRequest.set(null)"
        />
      }
    }
    @if (sessions.databaseRequest(); as request) {
      <!-- Prompt 019: a query on a database table as a live source. -->
      @defer (on immediate) {
        <app-database-dialog
          [start]="request.config"
          [startError]="request.error ?? null"
          (closed)="sessions.databaseRequest.set(null)"
        />
      }
    }
    @if (sessions.fieldsDialog(); as request) {
      @defer (on immediate) {
        <app-fields-dialog [request]="request" (closed)="sessions.fieldsDialog.set(null)" />
      }
    }
    <!-- Prompt 015: dialogs loaded on first use. -->
    @if (sessions.noteRequest(); as note) {
      @defer (on immediate) {
        <app-note-dialog
          [session]="note.session"
          [line]="note.line"
          (closed)="sessions.noteRequest.set(null)"
        />
      }
    }
    @if (sessions.exportRequest(); as target) {
      @defer (on immediate) {
        <app-export-dialog [session]="target" (closed)="sessions.exportRequest.set(null)" />
      }
    }
    @if (mcp.proposal(); as proposal) {
      <!-- Prompt 022: a proposal of the AI waits for the user. -->
      @defer (on immediate) {
        <app-mcp-proposal-dialog [proposal]="proposal" />
      }
    }
    @if (workspaceService.confirm()) {
      @defer (on immediate) {
        <app-workspace-dialog kind="confirm" />
      }
    } @else if (workspaceService.missing()) {
      @defer (on immediate) {
        <app-workspace-dialog kind="missing" />
      }
    } @else if (workspaceService.report()) {
      @defer (on immediate) {
        <app-workspace-dialog kind="report" />
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }
    .main {
      flex: 1;
      min-height: 0;
    }
    .workspace {
      display: flex;
    }
    app-sidebar {
      flex: none;
    }
    .column {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
      position: relative;
    }
    .log-layer {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .log-layer.behind {
      visibility: hidden;
    }
    .dash-layer {
      position: absolute;
      inset: 0;
      z-index: 2;
    }
    .dash-layer.loading {
      margin: 0;
      padding: 16px;
      background: var(--bg-app);
      color: var(--text-dim);
    }
    .log-row {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
    }
    .log {
      flex: 1 1 0;
      min-width: 0;
    }
    app-detail-panel {
      flex: none;
    }
    .error {
      position: fixed;
      left: 50%;
      bottom: 38px;
      transform: translateX(-50%);
      z-index: 5;
      display: flex;
      align-items: center;
      gap: 10px;
      max-width: 80vw;
      padding: 7px 8px 7px 14px;
      background: var(--lv-fatal-bg);
      color: var(--lv-fatal-fg);
      border-radius: var(--radius);
      box-shadow: 0 4px 16px rgb(0 0 0 / 40%);
    }
    .drop {
      position: fixed;
      inset: 8px;
      z-index: 6;
      display: grid;
      place-items: center;
      border: 2px dashed var(--accent);
      border-radius: 10px;
      background: color-mix(in srgb, var(--bg-app) 80%, transparent);
      font-size: 18px;
      pointer-events: none;
    }
  `,
})
export class App implements OnInit, OnDestroy {
  protected readonly sessions = inject(LogSessionService);
  protected readonly settings = inject(SettingsService);
  protected readonly i18n = inject(I18nService);
  /** Prompt 020: created first, it puts the colour scheme on screen and shows the window. */
  protected readonly theme = inject(ThemeService);
  protected readonly sidebar = inject(SidebarState);
  /** Prompt 015; created here so `.lcw` paths open as workspaces from everywhere. */
  protected readonly workspaceService = inject(WorkspaceService);

  protected readonly active = computed(() => this.sessions.active());
  protected readonly settingsOpen = signal(false);
  /** Prompt 021: the shortcut editor, `read` as an overview (`?`). */
  protected readonly shortcutsOpen = signal<'edit' | 'read' | null>(null);
  private readonly actions = inject(ActionService);
  protected readonly mcp = inject(McpService);
  private readonly update = inject(UpdateService);
  protected readonly pathDialogOpen = signal(false);
  protected readonly mergeDialogOpen = signal(false);
  protected readonly dropActive = signal(false);

  // Detail panel (prompt 004): visibility and height are global settings, the height is stored when a
  // drag ends; in between `dragHeight` holds it.
  protected readonly panelMin = PANEL_MIN;
  protected readonly defaultDetailHeight = DEFAULT_SETTINGS.detailHeight;
  protected readonly dragHeight = signal<number | null>(null);
  private readonly workspace = viewChild<ElementRef<HTMLElement>>('workspace');
  private readonly workspaceH = signal(0);
  protected readonly panelMaxH = computed(() => panelMax(this.workspaceH()));
  protected readonly panelH = computed(() =>
    this.settings.settings().detailVisible
      ? panelHeight(this.dragHeight() ?? this.settings.settings().detailHeight, this.workspaceH())
      : 0,
  );
  // Sidebar (prompt 005): the width is stored when a drag ends, like the detail height.
  protected readonly sidebarMin = SIDEBAR_MIN;
  protected readonly defaultSidebarWidth = DEFAULT_SETTINGS.sidebarWidth;
  protected readonly dragWidth = signal<number | null>(null);
  private readonly workspaceW = signal(0);
  protected readonly sidebarMaxW = computed(() => sidebarMax(this.workspaceW()));
  protected readonly sidebarW = computed(() =>
    sidebarWidth(this.dragWidth() ?? this.settings.settings().sidebarWidth, this.workspaceW()),
  );
  private workspaceObserver: ResizeObserver | null = null;
  private dialogOpen = false;
  private readonly cleanups: (() => void)[] = [];

  constructor() {
    effect(() => {
      const element = this.workspace()?.nativeElement;
      this.workspaceObserver?.disconnect();
      this.workspaceObserver = null;
      if (!element) return;
      const measure = () => {
        this.workspaceH.set(element.clientHeight);
        this.workspaceW.set(element.clientWidth);
        this.sidebar.setWidth(element.clientWidth);
      };
      measure();
      this.workspaceObserver = new ResizeObserver(measure);
      this.workspaceObserver.observe(element);
    });
    if (isTauri()) {
      effect(() => {
        // A filter tab (prompt 013) shows its chain.
        const name = this.active()?.tabLabel();
        void getCurrentWindow()
          .setTitle(name ? `${name} – Log Commander` : 'Log Commander')
          .catch(() => undefined);
      });
    }
  }

  async ngOnInit(): Promise<void> {
    // Prompt 021: the one keyboard handler; the shortcuts of the app are actions.
    this.cleanups.push(this.actions.attach(document));
    this.cleanups.push(this.registerActions());
    this.actions.reportError = (message) => this.sessions.showError(message);
    const engine = this.actions.load();
    await this.settings.load();
    await engine;
    const notice = this.actions.startNotice();
    if (notice) this.sessions.showError(notice);
    if (!isTauri()) return;
    await this.sessions.refreshProfiles();
    await this.sessions.loadWineventSupport();
    // Prompt 022: AI control listens and follows its setting (off by default: no port).
    this.mcp.start();
    // Asks GitHub for a newer version only when the setting is on (off by default), once a day.
    this.update.startCheck();
    // Menu entries are actions too; their accelerators follow the keymap (ActionService).
    this.cleanups.push(
      await listen<string>('menu-action', (event) => {
        const id = event.payload;
        if (typeof id === 'string' && this.actions.engine()?.isActionId(id)) {
          this.actions.run(id as ActionId, 'menu');
        }
      }),
    );
    this.cleanups.push(
      await listen<string>('menu-language', (event) => {
        const lang = event.payload;
        if (isLanguageSetting(lang)) {
          this.i18n.setLanguage(lang);
        }
      }),
    );
    this.cleanups.push(
      await getCurrentWebview().onDragDropEvent((event) => {
        const payload = event.payload;
        if (payload.type === 'enter' || payload.type === 'over') {
          this.dropActive.set(true);
        } else if (payload.type === 'leave') {
          this.dropActive.set(false);
        } else {
          this.dropActive.set(false);
          for (const path of payload.paths) void this.sessions.open(path);
        }
      }),
    );
    await this.openFromCommandLine();
  }

  ngOnDestroy(): void {
    this.workspaceObserver?.disconnect();
    for (const cleanup of this.cleanups) cleanup();
  }

  /** The actions of the app shell: open, tabs, layout, dialogs. */
  private registerActions(): () => void {
    const withSession = (run: (session: SessionState) => unknown) => () => {
      const session = this.sessions.active();
      if (session) void run(session);
    };
    return this.actions.registerAll({
      OPEN_FILE: () => this.openFile(),
      OPEN_PATH: () => this.pathDialogOpen.set(true),
      OPEN_SOURCE: () => this.openSource(),
      OPEN_REMOTE: () => this.openRemote(),
      MERGE_FILES: () => this.mergeDialogOpen.set(true),
      EXPORT: () => this.openExport(),
      OPEN_WORKSPACE: () => this.workspaceService.open(),
      SAVE_WORKSPACE: () => this.workspaceService.save(),
      OPEN_SETTINGS: () => this.settingsOpen.set(true),
      CLOSE_TAB: () => {
        const id = this.sessions.activeId();
        if (id !== null) void this.sessions.close(id);
      },
      NEXT_TAB: () => this.sessions.cycle(1),
      PREV_TAB: () => this.sessions.cycle(-1),
      // Prompt 013: the result of the active tab as a new tab, to filter further there.
      NEW_FILTER_TAB: withSession((s) => this.sessions.openFilterTab(s)),
      TOGGLE_SIDEBAR: () => this.sidebar.toggle(),
      // Prompt 012: log or dashboard of the active tab.
      TOGGLE_DASHBOARD: withSession((s) => this.sessions.toggleDashboard(s)),
      COLOR_SCHEME: () => this.theme.pickerOpen.set(true),
      OPEN_SHORTCUTS: () => this.shortcutsOpen.set('edit'),
      SHOW_SHORTCUTS: () => this.shortcutsOpen.set('read'),
      CHECK_UPDATE: () => void this.update.check(true),
      // Prompt 022: AI control.
      MCP_SHOW_HISTORY: () => this.mcp.panelOpen.set(true),
      MCP_DISCONNECT: () => void this.mcp.disconnect(),
      MCP_TOGGLE_HIDDEN: () => this.mcp.toggleHidden(),
    });
  }

  protected commitWidth(width: number): void {
    this.dragWidth.set(null);
    this.settings.update({ sidebarWidth: width });
  }

  protected commitHeight(height: number): void {
    this.dragHeight.set(null);
    this.settings.update({ detailHeight: height });
  }

  protected async openFile(): Promise<void> {
    if (this.dialogOpen) return;
    this.dialogOpen = true;
    try {
      const chosen = await openDialog({
        multiple: true,
        title: this.i18n.t('app.openLogDialogTitle'),
      });
      for (const path of chosen ?? []) void this.sessions.open(path);
    } catch (e) {
      this.sessions.showError(String(e));
    } finally {
      this.dialogOpen = false;
    }
  }

  /** Prompt 016: the dialog „Quelle öffnen“. */
  protected openSource(): void {
    if (!this.sessions.sourceRequest()) this.sessions.sourceRequest.set({ config: null });
  }

  /** Prompt 017: the dialog „Remote-Datei“. */
  protected openRemote(): void {
    if (!this.sessions.remoteRequest()) this.sessions.remoteRequest.set({ config: null });
  }

  /** Prompt 015: the export dialog for the active tab. */
  protected openExport(): void {
    const session = this.sessions.active();
    if (session) this.sessions.exportRequest.set(session);
  }

  private async openFromCommandLine(): Promise<void> {
    try {
      const matches = await getMatches();
      const value = matches.args['file']?.value;
      const paths = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
      for (const path of paths) await this.sessions.open(path);
    } catch (e) {
      // Unknown arguments of a launcher are no reason to bother the user.
      console.warn('command line ignored', e);
    }
  }
}
