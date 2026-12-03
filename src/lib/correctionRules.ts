// Rules for clock in/out correction requests (pengajuan koreksi).

export type CloseReason = 'already_recorded' | 'expired' | null;

/** A request is expired once its date falls in a month before the current one (requests are current-month only). */
export const isExpiredRequest = (requestDate: string, today: string): boolean =>
  requestDate.slice(0, 7) < today.slice(0, 7);

/** A pending request is overdue once it has waited more than `hours` (default 24) for a decision. */
export const isOverdueRequest = (createdAt: string, now: number, hours = 24): boolean =>
  now - new Date(createdAt).getTime() > hours * 3600_000;

/**
 * Why a pending request may be closed without a review:
 * - a "missing" (susulan) request whose date already has attendance times, or
 * - a request whose date is expired.
 */
export const closeReasonFor = (
  r: { request_kind: string; request_date: string },
  hasRecordOnDate: boolean,
  today: string,
): CloseReason => {
  if (r.request_kind === 'missing' && hasRecordOnDate) return 'already_recorded';
  if (isExpiredRequest(r.request_date, today)) return 'expired';
  return null;
};
