import { useCallback, useEffect, useState } from "react";

import { useFetch } from "./useFetch";
import { useNotification } from "./useNotification";

// Admin session: { token, expiresAt, username }. sessionStorage = it survives
// reloads but ends when the tab is closed (besides expiring with the token).
const SESSION_KEY = "obi-admin-session";

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    if (
      session?.token &&
      session?.expiresAt &&
      new Date(session.expiresAt).getTime() > Date.now()
    )
      return session;
  } catch {
    // invalid or unavailable storage
  }
  return null;
}

function writeSession(session) {
  try {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // the session is still kept in memory
  }
}

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

const isAuthError = (err) => err?.status === 401 || err?.status === 403;

/**
 * Login/logout of the admin and authenticated requests to `/admin/*`.
 *
 * - `session`: null when logged out
 * - `checking`: true while a saved token is being validated by the backend
 * - `adminPost(path, body)` / `adminGet(path, options)`: requests with the
 *   token; log out on 401/403
 */
export function useAdminAuth() {
  const { get, post } = useFetch();
  const { showNotification } = useNotification();

  const [session, setSession] = useState(readSession);
  const [checking, setChecking] = useState(() => readSession() !== null);

  const logout = useCallback(() => {
    writeSession(null);
    setSession(null);
  }, []);

  const expireSession = useCallback(() => {
    logout();
    showNotification("warning", "Sua sessão expirou. Faça login novamente.");
  }, [logout, showNotification]);

  const login = useCallback(
    async (username, password) => {
      const data = await post("/admin/login", { username, password });
      const newSession = {
        token: data.token,
        expiresAt: data.expires_at,
        username,
      };
      writeSession(newSession);
      setSession(newSession);
      return newSession;
    },
    [post],
  );

  // a token saved before (e.g. page reloaded) is checked once with the backend
  useEffect(() => {
    const saved = readSession();
    if (!saved) return;

    let active = true;
    get("/admin/verify", {
      headers: authHeader(saved.token),
      skipLoading: true,
    })
      .catch((err) => {
        // backend offline: keep the session, the next request will tell
        if (active && isAuthError(err)) expireSession();
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [get, expireSession]);

  // logs out by itself when the token expires
  useEffect(() => {
    if (!session) return;
    const remaining = new Date(session.expiresAt).getTime() - Date.now();
    const timer = setTimeout(expireSession, Math.max(remaining, 0));
    return () => clearTimeout(timer);
  }, [session, expireSession]);

  const adminPost = useCallback(
    async (path, body) => {
      if (!session) throw new Error("Não autenticado");
      try {
        return await post(path, body, { headers: authHeader(session.token) });
      } catch (err) {
        if (isAuthError(err)) expireSession();
        throw err;
      }
    },
    [post, session, expireSession],
  );

  const adminGet = useCallback(
    async (path, options = {}) => {
      if (!session) throw new Error("Não autenticado");
      try {
        return await get(path, {
          ...options,
          headers: authHeader(session.token),
        });
      } catch (err) {
        if (isAuthError(err)) expireSession();
        throw err;
      }
    },
    [get, session, expireSession],
  );

  return { session, checking, login, logout, adminPost, adminGet };
}
