import { cookies } from "next/headers";

import {
  loadActorFromSessionToken,
  sessionCookieName,
} from "@/modules/auth/auth-service";

export async function currentActor() {
  const cookieStore = await cookies();
  return loadActorFromSessionToken(cookieStore.get(sessionCookieName)?.value);
}
