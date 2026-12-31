import { Link } from "react-router-dom";
import { useMemo, useState } from "react";

import { GoSidebarExpand } from "react-icons/go";
import { IoIosWarning } from "react-icons/io";
import { CiSearch } from "react-icons/ci";

import capivara_lago from "@images/others/capivara_lago.svg";

import { Logo } from "@ui/Logo";

import { useNavTree } from "@hooks";

import {
  SearchFilter,
  ItemSideBar,
  filterTree,
  hasActiveFilters,
  isUniqueLevel,
  getLevelLabel,
  getPhaseLabel,
} from "@feats/problemsFeat";

const capitalize = (str) =>
  str ? String(str).charAt(0).toUpperCase() + String(str).slice(1) : str;

const lower = (value) => String(value ?? "").toLowerCase();

export function ProblemsSidebar({ onQuestionSelect, activeQuestion }) {
  const { tree, error, refresh } = useNavTree();

  const [collapsed, setCollapsed] = useState(false);
  const [smallSearchOpen, setSmallSearchOpen] = useState(false);

  const [filters, setFilters] = useState({
    problem: "",
    year: "",
    phase: "",
    level: "",
  });

  // the whole tree is already here: searching is just filtering it
  const visibleTree = useMemo(() => filterTree(tree, filters), [tree, filters]);
  const searching = hasActiveFilters(filters);
  // with a search active every branch starts open; changing the search
  // remounts the tree so the branches follow the new result
  const treeKey = searching ? JSON.stringify(filters) : "all";

  const isActive = (year, phase, level, name) =>
    lower(activeQuestion?.year) === lower(year) &&
    lower(activeQuestion?.phase) === lower(phase) &&
    lower(activeQuestion?.level) === lower(level) &&
    lower(activeQuestion?.problem) === lower(name);

  const renderProblems = (year, phase, level, problems) =>
    problems.map((problem) => (
      <ItemSideBar
        key={problem.name}
        label={capitalize(problem.name)}
        suffix={problem.available ? "" : "*"}
        isSelected={isActive(year, phase, level, problem.name)}
        onSelect={() =>
          onQuestionSelect({
            year,
            phase: capitalize(phase),
            level: capitalize(level),
            problem: capitalize(problem.name),
            flag: problem.available,
            pdf: problem.pdf ?? "",
          })
        }
      />
    ));

  return (
    <div
      className={`sidebar-bg scrollbar ${!collapsed ? `border-0` : `border-e border-gray-800`}`}
    >
      <aside className="sidebar-text sidebar-aside">
        <div>
          <div
            className={
              !collapsed
                ? `flex justify-between pt-3 pb-1 items-center`
                : `flex flex-col items-center pt-2 mx-1 gap-y-2 `
            }
          >
            {!collapsed && (
              <Link className="topbar-icons ms-2" to="/">
                <Logo className="size-10" />
              </Link>
            )}

            <GoSidebarExpand
              className={
                !collapsed
                  ? `size-10 cursor-pointer me-2`
                  : `size-10 cursor-pointer rotate-180`
              }
              onClick={() => {
                const nextCollapsed = !collapsed;
                setCollapsed(nextCollapsed);
                if (!nextCollapsed) setSmallSearchOpen(false);
              }}
            />

            {collapsed && (
              <button onClick={() => setSmallSearchOpen(!smallSearchOpen)}>
                <CiSearch className="size-12 cursor-pointer" />
              </button>
            )}
          </div>
          {(!collapsed || smallSearchOpen) && (
            <SearchFilter
              filters={filters}
              setFilters={setFilters}
              showSmallSearch={smallSearchOpen}
              setSmallFilterOpen={setSmallSearchOpen}
              collapsed={collapsed}
              setCollapsed={setCollapsed}
            />
          )}
        </div>

        {!collapsed && (
          <>
            <ul key={treeKey}>
              {visibleTree.map((year) => (
                <ItemSideBar
                  key={year.year}
                  label={year.year}
                  defaultOpen={searching}
                >
                  {year.phases.map((phase) => (
                    <ItemSideBar
                      key={phase.phase}
                      label={getPhaseLabel(phase.phase)}
                      defaultOpen={searching}
                    >
                      {isUniqueLevel(phase)
                        ? renderProblems(
                            year.year,
                            phase.phase,
                            "",
                            phase.levels[0].problems,
                          )
                        : phase.levels.map((level) => (
                            <ItemSideBar
                              key={level.level}
                              label={getLevelLabel(level.level)}
                              defaultOpen={searching}
                            >
                              {renderProblems(
                                year.year,
                                phase.phase,
                                level.level,
                                level.problems,
                              )}
                            </ItemSideBar>
                          ))}
                    </ItemSideBar>
                  ))}
                </ItemSideBar>
              ))}
            </ul>

            {!tree && error && (
              <div className="h-[75%] max-w-full flex flex-col justify-center items-center text-center px-4">
                <IoIosWarning className="size-8 mb-4" />
                <p className="font-semibold">
                  Não foi possível carregar as questões
                </p>
                <button className="btn-info mt-4" onClick={refresh}>
                  Tentar novamente
                </button>
              </div>
            )}

            {tree && visibleTree.length === 0 && (
              <div className="h-[75%] max-w-full flex flex-col justify-center items-center">
                <img
                  src={capivara_lago}
                  alt="Capivara descansando em um lago"
                  className="w-44 mb-4"
                />
                <p className="font-semibold">Nenhum resultado encontrado</p>
                {searching && (
                  <p className="font-semibold">Tente outros filtros</p>
                )}
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
