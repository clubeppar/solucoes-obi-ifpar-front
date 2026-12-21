import { useCallback, useEffect, useState } from "react";

import { useFetch } from "./useFetch";

const STORAGE_KEY = "obi-nav-tree";

// Copy shared by every component while the site is open, so changing pages
// does not download the tree again
let memoryCache = null; // { version, tree }
// Whether the backend was already asked for updates during this visit
let revalidated = false;
// Request in flight, so components mounted together share a single call
let pending = null;

function readStorage() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      stored &&
      typeof stored.version === "string" &&
      Array.isArray(stored.tree)
    )
      return stored;
  } catch {
    // invalid or unavailable storage: ignore it
  }
  return null;
}

function writeStorage(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // storage full or blocked: the memory copy is still used
  }
}

// Asks the backend for the tree (or only whether it changed) and updates the
// caches. Does not touch React state, so it can be shared by every component.
function loadTree(get, { force = false } = {}) {
  if (!force && revalidated) return Promise.resolve(memoryCache);

  if (!pending) {
    const current = force ? null : memoryCache;
    const query = current
      ? `?version=${encodeURIComponent(current.version)}`
      : "";

    pending = get(`/nav/tree${query}`, { skipLoading: Boolean(current) })
      .then((data) => {
        if (!data?.unchanged && Array.isArray(data?.tree)) {
          memoryCache = { version: data.version, tree: data.tree };
          writeStorage(memoryCache);
        }
        revalidated = true;
        return memoryCache;
      })
      .finally(() => {
        pending = null;
      });
  }

  return pending;
}

/**
 * Makes the next `useNavTree` (e.g. the next visit to the problems page) ask
 * the backend again, instead of waiting for the next visit to the site.
 * Called after the admin changes the questions.
 */
export function invalidateNavTree() {
  revalidated = false;
}

/**
 * Returns the whole navigation tree (years > phases > levels > problems).
 *
 * The tree is saved in localStorage with its version. When there is a saved
 * copy it is shown right away and the backend is asked only once per visit
 * whether it changed (`/nav/tree?version=...`); the tree is downloaded again
 * only when the version is different.
 */
export function useNavTree() {
  const { get } = useFetch();

  const [cache, setCache] = useState(() => {
    if (!memoryCache) memoryCache = readStorage();
    return memoryCache;
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    loadTree(get)
      .then((result) => {
        if (!active) return;
        setCache(result);
        setError(null);
      })
      .catch((err) => {
        // keeps showing the cached tree (if any) when the backend is offline
        if (active) setError(err);
      });

    return () => {
      active = false;
    };
  }, [get]);

  // e.g. "try again" button: always downloads the full tree
  const refresh = useCallback(async () => {
    try {
      const result = await loadTree(get, { force: true });
      setCache(result);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, [get]);

  return {
    tree: cache?.tree ?? null,
    version: cache?.version ?? null,
    error,
    refresh,
  };
}
