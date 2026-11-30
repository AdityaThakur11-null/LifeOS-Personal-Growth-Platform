import type { ThemePref, User, Workspace } from "./types";
import { emptyWorkspace, sanitizeWorkspace } from "./seed";
import { uid } from "./utils";
import { emailError, nameError } from "./validation";

/*
 * Local-first persistence. Everything lives in this browser's localStorage.
 * Accounts are a convenience for separating workspaces on one device -
 * they are NOT a security boundary. For real multi-device accounts, replace
 * this file with calls to a backend (see README, "Going to production").
 */

const KEYS = { accounts: "lifeos:accounts", session: "lifeos:session", theme: "lifeos:theme", ws: (id: string) => `lifeos:ws:${id}` };

interface Account {
  id: string;
  name: string;
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

export const DEMO_USER: User = { id: "demo", name: "Alex Demo", email: "demo@lifeos.app", isDemo: true };

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");

async function hashPassword(password: string, salt: string) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(password) as BufferSource, "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: enc.encode(salt) as BufferSource, iterations: 120_000, hash: "SHA-256" },
      key,
      256,
    );
    return hex(bits);
  }
  // Insecure contexts (plain http) have no SubtleCrypto. Weak fallback, demo only.
  let h = 5381;
  for (const c of password + salt) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
  return "weak" + (h >>> 0).toString(16);
}

const publicUser = (a: Account): User => ({ id: a.id, name: a.name, email: a.email });
const normEmail = (e: string) => e.trim().toLowerCase();

export type AuthResult = { ok: true; user: User } | { ok: false; error: string; field?: "email" | "password" | "name" };

export async function signUp(name: string, email: string, password: string): Promise<AuthResult> {
  const accounts = read<Account[]>(KEYS.accounts, []);
  const e = normEmail(email);
  if (nameError(name)) return { ok: false, error: nameError(name), field: "name" };
  if (emailError(e)) return { ok: false, error: emailError(e), field: "email" };
  if (password.length < 8)
    return { ok: false, error: "Use at least 8 characters.", field: "password" };
  if (e === DEMO_USER.email || accounts.some((a) => a.email === e))
    return { ok: false, error: "An account with this email already exists. Log in instead.", field: "email" };
  const salt = uid("salt");
  const account: Account = { id: uid("u"), name: name.trim(), email: e, salt, hash: await hashPassword(password, salt), createdAt: new Date().toISOString() };
  if (!write(KEYS.accounts, [...accounts, account])) return { ok: false, error: "Your browser blocked local storage, so the account could not be saved." };
  return { ok: true, user: publicUser(account) };
}

export async function logIn(email: string, password: string): Promise<AuthResult> {
  const e = normEmail(email);
  if (emailError(e)) return { ok: false, error: emailError(e), field: "email" };
  if (!password) return { ok: false, error: "Enter your password.", field: "password" };
  const account = read<Account[]>(KEYS.accounts, []).find((a) => a.email === e);
  if (!account) return { ok: false, error: "No account found for that email. Check the address or create an account.", field: "email" };
  if ((await hashPassword(password, account.salt)) !== account.hash) return { ok: false, error: "That password is not correct.", field: "password" };
  return { ok: true, user: publicUser(account) };
}

export function getSessionUser(): User | null {
  const id = read<string | null>(KEYS.session, null);
  if (!id) return null;
  if (id === DEMO_USER.id) return DEMO_USER;
  const a = read<Account[]>(KEYS.accounts, []).find((x) => x.id === id);
  return a ? publicUser(a) : null;
}

export const setSession = (id: string | null) => (id ? write(KEYS.session, id) : localStorage.removeItem(KEYS.session));

export function deleteAccount(id: string) {
  write(KEYS.accounts, read<Account[]>(KEYS.accounts, []).filter((a) => a.id !== id));
  localStorage.removeItem(KEYS.ws(id));
  localStorage.removeItem(KEYS.session);
}

export function loadWorkspace(user: User): Workspace | null {
  return sanitizeWorkspace(read<unknown>(KEYS.ws(user.id), null));
}

export const saveWorkspace = (userId: string, ws: Workspace) => write(KEYS.ws(userId), ws);

export function loadOrCreateWorkspace(user: User, trackId?: string): Workspace {
  return loadWorkspace(user) ?? emptyWorkspace(user.name, trackId);
}

export const getTheme = (): ThemePref => {
  try {
    const t = localStorage.getItem(KEYS.theme);
    return t === "light" || t === "system" ? t : "dark";
  } catch {
    return "dark";
  }
};
export const saveTheme = (t: ThemePref) => {
  try {
    localStorage.setItem(KEYS.theme, t);
  } catch {}
};
export const THEME_KEY = KEYS.theme;
