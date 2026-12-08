import { currentIntlLocale } from '../core/i18n/i18n';

const numberFormats = new Map<string, Intl.NumberFormat>();

function getNumberFormat(locale: string): Intl.NumberFormat {
  let fmt = numberFormats.get(locale);
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale);
    numberFormats.set(locale, fmt);
  }
  return fmt;
}

export function formatCount(value: number): string {
  return getNumberFormat(currentIntlLocale()).format(value);
}

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export function formatBytes(bytes: number): string {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  return `${value.toLocaleString(currentIntlLocale(), { maximumFractionDigits: digits })} ${UNITS[unit]}`;
}

export function baseName(path: string): string {
  return path.split(/[\\/]/).pop() || path;
}
