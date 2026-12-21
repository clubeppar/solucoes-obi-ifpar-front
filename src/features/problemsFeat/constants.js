const LEVEL_NAMES = {
  m: "Mirim",
  j: "Júnior",
  s: "Sênior",
  u: "Universitário",
};

/**
 * Returns the display label of a level key ("m" -> "Nível Mirim", "1" -> "Nível 1").
 * With `short`, named levels are abbreviated ("N. Mirim"); numeric ones stay "Nível 1".
 */
export function getLevelLabel(key, { short = false } = {}) {
  if (key == null || key === "") return "";
  const name = LEVEL_NAMES[String(key).toLowerCase()];
  if (!name) return `Nível ${String(key).toUpperCase()}`;
  return `${short ? "N." : "Nível"} ${name}`;
}

/**
 * Returns the display label of a phase key ("cf" -> "Competição Feminina", "1" -> "Fase 1").
 * With `short`, returns "Comp. Fem" for "cf".
 */
export function getPhaseLabel(key, { short = false } = {}) {
  if (key == null || key === "") return "";
  if (String(key).toLowerCase() === "cf")
    return short ? "Comp. Fem" : "Competição Feminina";
  return `Fase ${key}`;
}

// list that exports all available years from the OBI starting from 2000
export const yearList = [];
const atualDate = new Date();
for (let i = atualDate.getFullYear(); i >= 2000; i--) {
  yearList.push({ value: String(i), key: String(i) });
}

// list that exports all available phases from the OBI (cf, 0, 1, 2, 3)
export const phaseList = ["cf", "0", "1", "2", "3"].map((key) => ({
  value: getPhaseLabel(key, { short: true }),
  key,
}));

// list that exports all avaible levels from the OBI (m, j, s, u, 1, 2)
export const levelList = ["m", "j", "s", "u", "1", "2"].map((key) => ({
  value: getLevelLabel(key),
  key,
}));
