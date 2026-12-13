import { useEffect, useRef, useState } from "react";

import { CiFilter, CiSearch } from "react-icons/ci";

import { ModalFilter } from "./ModalFilter";

/**
 * SearchFilter component is responsible for rendering the search input and filter button.
 * The filtering itself happens in the sidebar (over the tree already loaded),
 * so every change is applied right away, without requests.
 */
export function SearchFilter({
  filters,
  setFilters,
  showSmallSearch,
  setSmallFilterOpen,
  collapsed,
  setCollapsed,
}) {
  const [isOpenFilter, setIsOpenFilter] = useState(false);

  const [draftFilters, setDraftFilters] = useState({
    year: "",
    phase: "",
    level: "",
  });

  // in the collapsed sidebar the results only appear when it is expanded
  const expandSidebar = () => {
    if (!collapsed) return;
    setSmallFilterOpen(false);
    setCollapsed(false);
  };

  const refTimer = useRef(null);

  const clearExpandTimer = () => {
    if (refTimer.current) {
      clearTimeout(refTimer.current);
      refTimer.current = null;
    }
  };

  const handleSearchChange = (value) => {
    setFilters((prev) => ({ ...prev, problem: value }));

    // collapsed: wait the user stop typing before expanding the sidebar
    if (collapsed) {
      clearExpandTimer();
      refTimer.current = setTimeout(expandSidebar, 800);
    }
  };

  const handleApplyFilters = (queryObject = null) => {
    const nextFilters = queryObject ? queryObject : { ...draftFilters };

    setFilters((prev) => ({
      ...prev,
      year: nextFilters.year || "",
      phase: nextFilters.phase || "",
      level: nextFilters.level || "",
    }));
    clearExpandTimer();
    expandSidebar();
  };

  function getFilterPosition() {
    setDraftFilters(() => ({
      year: filters.year,
      phase: filters.phase,
      level: filters.level,
    }));

    setIsOpenFilter(true);
  }

  useEffect(() => {
    return () => {
      clearExpandTimer();
    };
  }, []);

  if (!showSmallSearch && collapsed) return null;

  return (
    <div
      className={
        "py-1" +
        (showSmallSearch
          ? " w-max h-12 rounded-2xl fixed inset-x-15 inset-y-15 z-100 flex items-center justify-center bg-gray-800"
          : "")
      }
    >
      {isOpenFilter && (
        <ModalFilter
          onClose={() => setIsOpenFilter(false)}
          draftFilters={draftFilters}
          setDraftFilters={setDraftFilters}
          handleGet={handleApplyFilters}
          onCancelFilters={clearExpandTimer}
        />
      )}

      <div className="mx-2 my-3 flex items-center gap-2">
        <div className="relative min-w-0 grow">
          <CiSearch className="pointer-events-none absolute left-3 top-1/2 size-6 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar questão..."
            className="h-9 w-full rounded-full border border-transparent bg-gray-900 pl-10 pr-3 text-sm text-gray-400 shadow-sm outline-none transition placeholder:text-stone-300/80 placeholder:hover:text-gray-200 hover:bg-gray-500 hover:text-gray-300"
            value={filters.problem}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-transparent bg-gray-900 text-gray-400 shadow-sm transition hover:cursor-pointer hover:bg-gray-500 hover:text-gray-200"
          onClick={() => {
            getFilterPosition();
          }}
        >
          <CiFilter className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
