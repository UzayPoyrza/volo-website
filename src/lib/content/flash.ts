import { cookies } from "next/headers";

const FLASH_ERROR_COOKIE = "volo_dashboard_error";

const KNOWN_ERRORS: Record<string, string> = {
  "signin-failed": "Sign-in could not be completed. Try Google or your email and password.",
};

export async function setFlashError(message: string): Promise<void> {
  const store = await cookies();
  store.set(FLASH_ERROR_COOKIE, message.slice(0, 300), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 120,
  });
}

export async function readFlashError(marker: string | undefined): Promise<string | undefined> {
  if (!marker) return undefined;
  if (marker !== "1") return KNOWN_ERRORS[marker];
  const store = await cookies();
  return store.get(FLASH_ERROR_COOKIE)?.value || undefined;
}
