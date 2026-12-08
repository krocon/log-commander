import { TranslationKey, tr, trPlural } from '../../core/i18n/i18n';
import { McpProbe } from '../../core/mcp/mcp.models';

/** Localized texts of AI control (prompt 022): history, connection test, setup lines. Pure, with spec. */

export function historyTime(at: number): string {
  const d = new Date(at);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
}

const RESULT_KEYS: Record<string, TranslationKey> = {
  ok: 'mcp.result.ok',
  confirmed: 'mcp.result.confirmed',
  cancelled: 'mcp.result.cancelled',
  timeout: 'mcp.result.timeout',
  tab_not_found: 'mcp.result.tab_not_found',
  stale_view: 'mcp.result.stale_view',
  denied: 'mcp.result.denied',
  busy: 'mcp.result.busy',
  invalid_args: 'mcp.result.invalid_args',
  invalid_filter: 'mcp.result.invalid_filter',
  invalid_search: 'mcp.result.invalid_search',
  invalid_query: 'mcp.result.invalid_query',
  report_building: 'mcp.result.report_building',
  limit_exceeded: 'mcp.result.limit_exceeded',
  too_many_views: 'mcp.result.too_many_views',
};

export function historyResult(code: string): string {
  const key = RESULT_KEYS[code];
  return key ? tr(key) : code;
}

/** The line for Claude Code, quoted for the shell of the platform. */
export function claudeCodeLine(sidecar: string, windows: boolean): string {
  const quoted = windows ? `"${sidecar}"` : `'${sidecar.replace(/'/g, `'\\''`)}'`;
  return `claude mcp add --scope user log-commander -- ${quoted}`;
}

/** The entry for Claude Desktop / Cursor (`mcpServers`). */
export function desktopConfig(sidecar: string): string {
  return JSON.stringify({ mcpServers: { 'log-commander': { command: sidecar } } }, null, 2);
}

/** What the connection test found, in one sentence. */
export function probeText(p: McpProbe): string {
  if (p.ok) {
    const tabs = p.tabs === null ? '' : trPlural('mcp.probe.tabs', p.tabs);
    return tr('mcp.probe.ok', { tools: p.tools, tabs });
  }
  switch (p.step) {
    case 'start':
      return p.code === 'not_found' ? tr('mcp.probe.missing') : tr('mcp.probe.startFailed');
    case 'initialize':
    case 'tools':
      return tr('mcp.probe.notMcp');
    case 'app':
      return p.code === 'not_running'
        ? tr('mcp.probe.notRunning')
        : tr('mcp.probe.appError', { code: p.code ?? tr('mcp.probe.unknownCode') });
  }
}
