/**
 * Pure, unit-testable scheduling & throttling rules for BIO-INEXA PWA Service Worker update checks.
 */

export const PWA_UPDATE_CHECK_MIN_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes throttle on focus/visibility
export const PWA_UPDATE_PERIODIC_INTERVAL_MS = 60 * 60 * 1000; // 60 minutes background poll

export interface UpdateCheckContext {
  lastCheckAtMs: number;
  nowMs: number;
  isOnline: boolean;
  isVisible: boolean;
  minIntervalMs?: number;
}

export function shouldTriggerUpdateCheck(ctx: UpdateCheckContext): boolean {
  if (!ctx.isOnline || !ctx.isVisible) {
    return false;
  }
  const minInterval = ctx.minIntervalMs ?? PWA_UPDATE_CHECK_MIN_INTERVAL_MS;
  if (ctx.lastCheckAtMs <= 0) {
    return true;
  }
  return ctx.nowMs - ctx.lastCheckAtMs >= minInterval;
}
