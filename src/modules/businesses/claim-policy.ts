import { emailDomain } from "@/lib/security/secure-token";

const freeEmailDomains = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "yahoo.co.in",
  "icloud.com",
  "proton.me",
  "protonmail.com",
]);

export type ClaimPolicyResult = Readonly<{
  method: "CORPORATE_DOMAIN" | "MANUAL_REVIEW" | "EXISTING_OWNER_INVITE";
  state: "APPROVED" | "VERIFICATION_PENDING";
  reason: string;
}>;

export function decideBusinessClaim(input: {
  claimantEmail: string;
  websiteDomain: string | null;
  hasExistingOwner: boolean;
}): ClaimPolicyResult {
  if (input.hasExistingOwner) {
    return {
      method: "EXISTING_OWNER_INVITE",
      state: "VERIFICATION_PENDING",
      reason: "An existing owner must approve this additional owner.",
    };
  }

  const claimantDomain = emailDomain(input.claimantEmail);
  const websiteDomain = input.websiteDomain
    ?.trim()
    .toLowerCase()
    .replace(/^www\./, "");

  if (
    websiteDomain &&
    claimantDomain === websiteDomain &&
    !freeEmailDomains.has(claimantDomain)
  ) {
    return {
      method: "CORPORATE_DOMAIN",
      state: "APPROVED",
      reason: "Verified corporate email matches the published website domain.",
    };
  }

  return {
    method: "MANUAL_REVIEW",
    state: "VERIFICATION_PENDING",
    reason: "The claim requires evidence and manual review.",
  };
}
