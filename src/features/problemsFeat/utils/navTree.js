// Helpers for the navigation tree returned by `/nav/tree`:
// [{ year, phases: [{ phase, levels: [{ level, problems: [{ name, available }] }] }] }]

// lowercase, trimmed and without accents ("Sênior" -> "senior")
function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function hasActiveFilters(filters = {}) {
  return Boolean(
    normalize(filters.problem) ||
    filters.year ||
    filters.phase ||
    filters.level,
  );
}

/**
 * Returns only the branches that match every filter at the same time.
 * `year`, `phase` and `level` must be equal; `problem` only needs to be
 * contained in the problem name. Empty branches are removed.
 */
export function filterTree(tree, filters = {}) {
  if (!Array.isArray(tree)) return [];
  if (!hasActiveFilters(filters)) return tree;

  const term = normalize(filters.problem);
  const year = normalize(filters.year);
  const phase = normalize(filters.phase);
  const level = normalize(filters.level);

  return tree
    .filter((y) => !year || normalize(y.year) === year)
    .map((y) => ({
      ...y,
      phases: y.phases
        .filter((p) => !phase || normalize(p.phase) === phase)
        .map((p) => ({
          ...p,
          levels: p.levels
            .filter((l) => !level || normalize(l.level) === level)
            .map((l) => ({
              ...l,
              problems: l.problems.filter(
                (problem) => !term || normalize(problem.name).includes(term),
              ),
            }))
            .filter((l) => l.problems.length > 0),
        }))
        .filter((p) => p.levels.length > 0),
    }))
    .filter((y) => y.phases.length > 0);
}

// Some old exams have a single level without name (""): their problems are
// shown right below the phase
export function isUniqueLevel(phase) {
  return phase?.levels?.length === 1 && phase.levels[0].level === "";
}
