import { tr } from '../i18n/i18n';

/** Mirrors `AppError` in src-tauri/src/error.rs. */
export type ErrorCode =
  | 'not_found'
  | 'permission_denied'
  | 'is_a_directory'
  | 'io'
  | 'unknown_session'
  | 'unknown_profile'
  | 'invalid_profile'
  | 'invalid_search'
  | 'too_large'
  | 'no_timestamps'
  | 'invalid_merge'
  | 'invalid_rule'
  | 'invalid_query'
  | 'unknown_view'
  | 'too_many_views'
  | 'invalid_export'
  | 'file_changed'
  | 'invalid_workspace'
  | 'invalid_source'
  | 'port_in_use'
  | 'host_key_unknown'
  | 'host_key_changed'
  | 'auth_failed'
  | 'secret_required'
  | 'connection_failed'
  | 'unsupported'
  /** A newer call of the same kind ran first (prompt 023): nothing to show, the newer one did the work. */
  | 'superseded'
  | 'backend_unavailable'
  | 'unknown';

export interface AppError {
  code: ErrorCode;
  message: string;
  path?: string;
  /** The node of a filter expression (prompt 010) or the extraction rule (prompt 011) the error is about. */
  nodeId?: string;
  /** SSH details (prompt 017); never a secret. */
  remote?: RemoteDetail;
}

/** Mirrors `RemoteDetail` in error.rs. */
export interface RemoteDetail {
  keyType?: string;
  /** `SHA256:…` */
  fingerprint?: string;
  /** Where the other key is recorded (changed host key). */
  knownHosts?: string;
  knownHostsLine?: number;
  /** Which secret is needed. */
  secret?: 'password' | 'passphrase';
  /** The secret given was not accepted. */
  wrong: boolean;
  /** Why a host key is refused: other_key, revoked, unusable, cert_authority, unknown_marker, unreadable. */
  reason?: string;
}

/** The refusal of a host key in words (security review 017 M1). */
function hostKeyRefusal(error: AppError): string {
  const r = error.remote;
  const knownHosts = r?.knownHosts ?? 'known_hosts';
  const where = `${knownHosts}${r?.knownHostsLine ? tr('error.knownHostsLine', { line: r.knownHostsLine }) : ''}`;
  const shown = r?.fingerprint ?? '?';
  switch (r?.reason) {
    case 'revoked':
      return tr('error.hostKey.revoked', { where, shown });
    case 'unusable':
      return tr('error.hostKey.unusable', { where, shown });
    case 'cert_authority':
      return tr('error.hostKey.certAuthority', { where });
    case 'unknown_marker':
      return tr('error.hostKey.unknownMarker', { where });
    case 'unreadable':
      return tr('error.hostKey.unreadable', { knownHosts });
    default:
      return tr('error.hostKey.changed', { shown, where });
  }
}

export function toAppError(e: unknown): AppError {
  if (typeof e === 'object' && e !== null && 'code' in e && 'message' in e) {
    return e as AppError;
  }
  return { code: 'unknown', message: String(e) };
}

export function describeError(error: AppError): string {
  const where = error.path ? `: ${error.path}` : '';
  switch (error.code) {
    case 'not_found':
      return tr('error.notFound', { where });
    case 'permission_denied':
      return tr('error.permissionDenied', { where });
    case 'is_a_directory':
      return tr('error.isDirectory', { where });
    case 'no_timestamps':
      return tr('error.noTimestamps', { where });
    case 'invalid_merge':
      return tr('error.invalidMerge', { message: error.message, where });
    case 'invalid_rule':
      return tr('error.invalidRule', { message: error.message });
    case 'invalid_query':
      return tr('error.invalidQuery', { message: error.message });
    case 'unknown_view':
      return tr('error.unknownView');
    case 'too_many_views':
      return tr('error.tooManyViews');
    case 'invalid_export':
      return tr('error.invalidExport', { message: error.message, where });
    case 'file_changed':
      return tr('error.fileChanged');
    case 'invalid_workspace':
      return tr('error.invalidWorkspace', { message: error.message, where });
    case 'invalid_source':
      return tr('error.invalidSource', { message: error.message });
    case 'port_in_use':
      return tr('error.portInUse', { message: error.message });
    case 'host_key_unknown':
      return tr('error.hostKeyUnknown', {
        keyType: error.remote?.keyType ?? '',
        fingerprint: error.remote?.fingerprint ?? '',
      });
    case 'host_key_changed':
      return hostKeyRefusal(error);
    case 'auth_failed':
      return tr('error.authFailed', { message: error.message });
    case 'secret_required':
      if (error.remote?.secret === 'passphrase') {
        return error.remote.wrong ? tr('error.wrongPassphrase') : tr('error.passphraseRequired');
      }
      return error.remote?.wrong ? tr('error.wrongPassword') : tr('error.passwordRequired');
    case 'connection_failed':
      return tr('error.connectionFailed', { message: error.message });
    case 'unsupported':
      return tr('error.unsupported', { message: error.message });
    case 'backend_unavailable':
      return tr('error.backendUnavailable');
    default:
      return `${error.message}${where}`;
  }
}

/** A call the backend dropped because a newer one of its kind came first: not an error for the user. */
export function isSuperseded(error: unknown): boolean {
  return toAppError(error).code === 'superseded';
}
