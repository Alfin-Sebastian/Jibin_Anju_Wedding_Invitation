export interface ScrollState {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export interface WheelNavigationInput {
  deltaY: number;
  nowMs: number;
  lastStepMs: number;
  lastInnerScrollMs: number;
  isCoarsePointer: boolean;
  scrollState: ScrollState;
  cooldownMs?: number;
  minDeltaY?: number;
}

export type WheelNavigationDecision =
  | { action: 'ignore' }
  | { action: 'inner-scroll' }
  | { action: 'step'; direction: 1 | -1 };

/**
 * Preserves smooth wheel chapter transitions on desktop/laptop (even on
 * narrow split-screen windows), while allowing overflowing stages to scroll
 * through their content first before stepping at the top/bottom boundary.
 */
export function evaluateWheelNavigation(
  input: WheelNavigationInput
): WheelNavigationDecision {
  const {
    deltaY,
    nowMs,
    lastStepMs,
    lastInnerScrollMs,
    isCoarsePointer,
    scrollState,
    cooldownMs = 850,
    minDeltaY = 28,
  } = input;

  if (Math.abs(deltaY) < minDeltaY) {
    return { action: 'ignore' };
  }

  const hasOverflow = scrollState.scrollHeight > scrollState.clientHeight + 4;
  if (hasOverflow) {
    if (isCoarsePointer) {
      return { action: 'inner-scroll' };
    }

    const atTop = scrollState.scrollTop <= 2;
    const atBottom =
      scrollState.scrollTop + scrollState.clientHeight >= scrollState.scrollHeight - 2;

    if ((deltaY > 0 && !atBottom) || (deltaY < 0 && !atTop)) {
      return { action: 'inner-scroll' };
    }

    if (nowMs - lastInnerScrollMs < 450) {
      return { action: 'ignore' };
    }
  }

  if (nowMs - lastStepMs < cooldownMs) {
    return { action: 'ignore' };
  }

  return { action: 'step', direction: deltaY > 0 ? 1 : -1 };
}
