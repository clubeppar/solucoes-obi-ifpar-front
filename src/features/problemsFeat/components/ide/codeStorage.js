import { languageConfig } from "./constants";

// The IDE code is kept in the browser's localStorage: it survives reloads,
// closing the tab and closing the browser. It never leaves the user's computer
// and is removed only when they clear the browser data or restore the initial
// code in the IDE.

// Key per problem: "obi-code:<year>:<level>:<phase>:<problem>"
// Value: { language: "cpp", codes: { cpp: "...", python: "..." } }
// Only codes the user actually changed are stored (the default template is not).
const CODE_KEY_PREFIX = "obi-code:";
const LAST_LANGUAGE_KEY = "obi-ide:language";
export const DEFAULT_LANGUAGE = "cpp";

const isLanguage = (value) =>
  typeof value === "string" && Object.hasOwn(languageConfig, value);

// components that show whether a problem has saved code (useSyncExternalStore)
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

/**
 * Subscribes to changes of the saved code, including changes made in other
 * tabs. Meant for `useSyncExternalStore(subscribeSavedCode, () => hasSavedCode(key))`.
 */
export function subscribeSavedCode(listener) {
  const onStorage = (event) => {
    if (event.key === null || event.key.startsWith(CODE_KEY_PREFIX)) listener();
  };

  listeners.add(listener);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function readJSON(key) {
  try {
    const value = localStorage.getItem(key);
    // older versions kept the code in sessionStorage (only while the tab was open)
    return JSON.parse(value ?? sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: the code is still kept in memory while the IDE is open
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function getDefaultCode(language, problemName) {
  return languageConfig[language].defaultCode(problemName);
}

export function isDefaultCode(language, code, problemName) {
  return (
    String(code ?? "").trim() === getDefaultCode(language, problemName).trim()
  );
}

// Reads the stored entry of a problem. Also accepts the old format
// ({ cpp: "...", python: "..." }, with every language).
function readEntry(storageKey) {
  if (!storageKey) return { language: null, codes: {} };

  const stored = readJSON(storageKey);
  if (!stored || typeof stored !== "object")
    return { language: null, codes: {} };

  const rawCodes =
    stored.codes && typeof stored.codes === "object" ? stored.codes : stored;
  const codes = Object.fromEntries(
    Object.entries(rawCodes).filter(
      ([language, code]) => isLanguage(language) && typeof code === "string",
    ),
  );

  return {
    language: isLanguage(stored.language) ? stored.language : null,
    codes,
  };
}

/**
 * Initial state of the IDE for a problem: the code of every language (stored
 * or the default template) and the language to open.
 * Language: the last one used in this problem, else the last one used in any
 * problem, else C++.
 */
export function loadIdeState(storageKey, problemName) {
  const { language, codes } = readEntry(storageKey);

  const codeByLanguage = Object.fromEntries(
    Object.keys(languageConfig).map((lang) => [
      lang,
      codes[lang] ?? getDefaultCode(lang, problemName),
    ]),
  );

  const lastLanguage = readJSON(LAST_LANGUAGE_KEY);
  const initialLanguage =
    language ?? (isLanguage(lastLanguage) ? lastLanguage : DEFAULT_LANGUAGE);

  return { codeByLanguage, language: initialLanguage };
}

/** Saves the IDE state of a problem, keeping only the codes that were changed. */
export function saveIdeState(
  storageKey,
  problemName,
  codeByLanguage,
  language,
) {
  if (isLanguage(language)) writeJSON(LAST_LANGUAGE_KEY, language);
  if (!storageKey) return;

  const codes = Object.fromEntries(
    Object.entries(codeByLanguage).filter(
      ([lang, code]) => !isDefaultCode(lang, code, problemName),
    ),
  );

  if (Object.keys(codes).length === 0) removeKey(storageKey);
  else writeJSON(storageKey, { language, codes });

  notify();
}

/** Whether the user wrote code for this problem (in any language). */
export function hasSavedCode(storageKey) {
  return Object.keys(readEntry(storageKey).codes).length > 0;
}
