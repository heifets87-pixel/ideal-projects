export const formatCurrency = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₪ 0';
  return '₪ ' + Math.round(amount).toLocaleString('he-IL');
};

export const formatPercent = (value: number | undefined | null): string => {
  if (value === undefined || value === null || isNaN(value)) return '0%';
  return `${value.toFixed(1)}%`;
};

export const formatDate = (dateString?: string): string => {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('he-IL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateString;
  }
};

export const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Parse a date string as a LOCAL calendar date.
 * `new Date('2026-12-22')` is read as midnight UTC, which in Israel (UTC+2/+3)
 * is already 02:00/03:00 local time, so day counts came out one day too high.
 */
const toLocalDayStart = (dateString: string): number => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateString);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  }
  return new Date(new Date(dateString).setHours(0, 0, 0, 0)).getTime();
};

const todayStart = (): number => new Date().setHours(0, 0, 0, 0);

export const isOverdue = (dateString?: string): boolean => {
  if (!dateString) return false;
  const target = toLocalDayStart(dateString);
  if (isNaN(target)) return false;
  return target < todayStart();
};

export const daysUntil = (dateString?: string): number => {
  if (!dateString) return 0;
  const target = toLocalDayStart(dateString);
  if (isNaN(target)) return 0;
  // Math.round absorbs the 23/25-hour days around daylight saving changes.
  return Math.round((target - todayStart()) / (1000 * 60 * 60 * 24));
};
