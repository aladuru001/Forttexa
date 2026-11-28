import { isUserWalletRevoked } from "@/lib/storage/user-wallet-store";

/**
 * A revoked wallet binding cannot authorize another decision.
 *
 * Server-only: this reads the wallet store. It lives apart from the decision
 * engine on purpose, because the engine is imported (through the policy diff)
 * by client components, and anything it imports ends up in the browser bundle.
 */
export async function canPassDecisionGate(userId: string): Promise<boolean> {
  return !(await isUserWalletRevoked(userId));
}
