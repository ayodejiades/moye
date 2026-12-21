/**
 * Optional Google sign in for grown ups. Off unless a build is given all three public values below.
 *
 * It proves who an adult's Google account is, and nothing else. It never links a learner, never uploads a
 * local profile and never says the person is a parent or a teacher. Children do not need it for anything.
 * With the switch off, the account library is not even downloaded and no request is made.
 */
import type { Intent } from "@/components/adult-access";

export type GoogleConfig = { url: string; key: string };

/** The parts of the account library this file uses. Tests pass a stand in with the same shape. */
export interface AuthClient {
  signInWithOAuth(input: {
    provider: "google";
    options: { redirectTo: string; skipBrowserRedirect: true; queryParams: { prompt: string } };
  }): Promise<{ data: { url: string | null }; error: unknown }>;
  exchangeCodeForSession(code: string): Promise<{ error: unknown }>;
  getUser(): Promise<{ data: { user: { id: string } | null }; error: unknown }>;
  signOut(input: { scope: "local" }): Promise<{ error: unknown }>;
}

export interface Surroundings {
  load(config: GoogleConfig): Promise<AuthClient>;
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  online(): boolean;
  now(): number;
  origin: string;
  /** The address the browser is on now, read once when the adult comes back. */
  address(): string;
  /** Replaces the address so a code cannot be left in history, copied or refreshed into a second use. */
  cleanAddress(path: string): void;
  leave(url: string): void;
}

const MARKER = "moye.adult.pending.v1";
export const SESSION_KEY = "moye.adult.auth.v1";
export const RETURN_PATH = "/account-return";
const TEN_MINUTES = 10 * 60 * 1000;

/** Null means off. A half filled or wrong setup is off too, never half on. */
export function readGoogleConfig(on: string | undefined, url: string | undefined, key: string | undefined): GoogleConfig | null {
  if (on !== "1" || !url || !key || !key.startsWith("sb_publishable_")) return null;
  try {
    const project = new URL(url);
    if (project.protocol !== "https:" || !project.hostname.endsWith(".supabase.co")) return null;
    return { url: project.origin, key };
  } catch {
    return null;
  }
}

export function adultGoogle(config: GoogleConfig, around: Surroundings) {
  let client: Promise<AuthClient> | undefined;
  let finishing: Promise<string> | undefined;
  const auth = () => (client ??= around.load(config));

  const forget = () => {
    around.storage.removeItem(MARKER);
    around.storage.removeItem(SESSION_KEY);
    around.storage.removeItem(`${SESSION_KEY}-code-verifier`);
    around.storage.removeItem(`${SESSION_KEY}-user`);
  };

  async function begin(intent: Intent): Promise<void> {
    if (!around.online()) throw Error("offline");
    finishing = undefined;
    around.storage.setItem(MARKER, JSON.stringify({ intent, at: around.now() }));
    try {
      const { data, error } = await (await auth()).signInWithOAuth({
        provider: "google",
        // A shared computer may hold someone else's Google session, so always ask which account.
        options: { redirectTo: around.origin + RETURN_PATH, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } },
      });
      if (error || !data.url) throw Error("provider");
      const target = new URL(data.url);
      if (target.origin !== config.url) throw Error("redirect");
      around.leave(target.href);
    } catch (error) {
      around.storage.removeItem(MARKER);
      throw error;
    }
  }

  async function checkReturn(): Promise<string> {
    const here = new URL(around.address());
    const code = here.searchParams.get("code");
    const refused = here.searchParams.has("error") || here.searchParams.has("error_code");
    around.cleanAddress(RETURN_PATH);
    let pending: { intent?: unknown; at?: unknown } | null = null;
    try {
      pending = JSON.parse(around.storage.getItem(MARKER) ?? "null");
    } catch {
      pending = null;
    }
    around.storage.removeItem(MARKER);
    const at = pending?.at;
    const known = pending?.intent === "signup" || pending?.intent === "signin";
    const fresh = typeof at === "number" && Number.isSafeInteger(at) && around.now() >= at && around.now() - at <= TEN_MINUTES;
    if (refused || !code || !known || !fresh) throw Error("start again");

    const session = await auth();
    if ((await session.exchangeCodeForSession(code)).error) throw Error("exchange");
    const { data, error } = await session.getUser();
    if (error || !data.user) {
      await end().catch(() => undefined);
      throw Error("no verified user");
    }
    return data.user.id;
  }

  /** A code works once. React may ask twice, so both askers get the one answer. */
  const finish = () => (finishing ??= checkReturn());

  /** Always clears this tab. Throws when the account service could not confirm, so the page can say so. */
  async function end(): Promise<void> {
    finishing = undefined;
    try {
      const { error } = await (await auth()).signOut({ scope: "local" });
      if (error) throw Error("unconfirmed");
    } finally {
      forget();
      client = undefined;
    }
  }

  return { begin, finish, end };
}

const config = readGoogleConfig(
  process.env.NEXT_PUBLIC_ADULT_GOOGLE,
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

let live: ReturnType<typeof adultGoogle> | null = null;

/** The working connection in a build that has one, otherwise null. Call it in the browser only. */
export function liveGoogle(): ReturnType<typeof adultGoogle> | null {
  if (!config || typeof window === "undefined") return null;
  return (live ??= adultGoogle(config, {
    async load({ url, key }) {
      // The import must sit inside this test. That is what lets the bundler leave the library out of a build
      // with the switch off. tools/build-pages.mjs fails the build if it ever comes back.
      if (process.env.NEXT_PUBLIC_ADULT_GOOGLE === "1") {
        const { createClient } = await import("@supabase/supabase-js");
        return createClient(url, key, {
          auth: {
            flowType: "pkce",
            storage: window.sessionStorage,
            storageKey: SESSION_KEY,
            detectSessionInUrl: false,
            autoRefreshToken: true,
            persistSession: true,
          },
        }).auth as unknown as AuthClient;
      }
      throw Error("off");
    },
    storage: window.sessionStorage,
    online: () => navigator.onLine,
    now: () => Date.now(),
    origin: window.location.origin,
    address: () => window.location.href,
    cleanAddress: (path) => window.history.replaceState(null, "", path),
    leave: (url) => window.location.assign(url),
  }));
}

export const googleIsOn = config !== null;
