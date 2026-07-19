import type { PassportRevisionState } from "@/generated/prisma/client";

const allowedTransitions: Record<
  PassportRevisionState,
  readonly PassportRevisionState[]
> = {
  DRAFT: ["IN_REVIEW"],
  IN_REVIEW: ["DRAFT", "APPROVED"],
  APPROVED: ["SUPERSEDED"],
  SUPERSEDED: [],
};

export function assertPassportRevisionTransition(
  current: PassportRevisionState,
  next: PassportRevisionState,
): void {
  if (!allowedTransitions[current].includes(next)) {
    throw new Error(
      `Invalid Passport revision transition: ${current} -> ${next}`,
    );
  }
}
