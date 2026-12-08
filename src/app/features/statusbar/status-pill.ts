import { tr } from '../../core/i18n/i18n';
import { Status } from '../../core/log/log.models';

export interface StatusPill {
  label: string;
  cls: string;
}

/** What the status bar says. Trouble goes before a freeze, a freeze before everything else. */
export function statusPill(status: Status, frozen: boolean, follow: boolean): StatusPill {
  switch (status.kind) {
    case 'file_missing':
      return { label: tr('status.pill.missing'), cls: 'bad' };
    case 'error':
      return { label: tr('status.pill.error', { message: status.message }), cls: 'bad' };
  }
  if (frozen) return { label: tr('status.pill.frozen'), cls: 'frozen' };
  switch (status.kind) {
    case 'loading':
      return {
        label: tr('status.pill.loading', { percent: Math.round(status.progress * 100) }),
        cls: 'loading',
      };
    case 'truncated':
      return { label: tr('status.pill.truncated'), cls: 'warn' };
    case 'rotated':
      return { label: tr('status.pill.rotated'), cls: 'warn' };
    case 'live':
      return follow
        ? { label: tr('status.pill.live'), cls: 'live' }
        : { label: tr('status.pill.paused'), cls: 'paused' };
  }
}
