export type RateLimitPolicy = Readonly<{
  limit: number;
  windowMs: number;
  blockMs: number;
}>;

export type RateLimitState = Readonly<{
  count: number;
  windowStartedAt: Date;
  blockedUntil: Date | null;
}>;

export type RateLimitDecision = Readonly<{
  allowed: boolean;
  retryAfterSeconds: number;
  next: RateLimitState;
}>;

export function evaluateRateLimit(
  state: RateLimitState | null,
  policy: RateLimitPolicy,
  now: Date,
): RateLimitDecision {
  if (state?.blockedUntil && state.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(
        (state.blockedUntil.getTime() - now.getTime()) / 1000,
      ),
      next: state,
    };
  }

  if (
    !state ||
    now.getTime() - state.windowStartedAt.getTime() >= policy.windowMs
  ) {
    return {
      allowed: true,
      retryAfterSeconds: 0,
      next: { count: 1, windowStartedAt: now, blockedUntil: null },
    };
  }

  if (state.count >= policy.limit) {
    const blockedUntil = new Date(now.getTime() + policy.blockMs);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(policy.blockMs / 1000),
      next: { ...state, blockedUntil },
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    next: { ...state, count: state.count + 1, blockedUntil: null },
  };
}
