export const inputClass =
  "h-10 w-full rounded-xl border border-gray-700 bg-gray-900 px-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-blue-600 disabled:opacity-50";

export const checkboxLabelClass =
  "flex items-center gap-2 text-sm text-gray-300 cursor-pointer select-none";

/**
 * "2025, 2024 2023" -> { years: ["2025", "2024", "2023"], invalid: [] }
 * Empty text means "every year" (years = null).
 */
export function parseYears(text) {
  const parts = String(text ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean);

  if (parts.length === 0) return { years: null, invalid: [] };

  const invalid = parts.filter((part) => !/^\d{4}$/.test(part));
  const years = [...new Set(parts.filter((part) => /^\d{4}$/.test(part)))];
  return { years, invalid };
}

/** Backend command equivalent to an admin action: "python scripts/x.py 2025 --refresh". */
export function scriptCommand(script, ...args) {
  return ["python", `scripts/${script}`, ...args.flat().filter(Boolean)].join(
    " ",
  );
}

export function formatYears(years) {
  if (!years || years.length === 0) return "nenhum ano";
  return years.join(", ");
}
