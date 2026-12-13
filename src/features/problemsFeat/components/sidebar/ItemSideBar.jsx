import { useState } from "react";

import { GoChevronDown } from "react-icons/go";

/**
 * Item of the sidebar tree.
 * With `children` it is a branch that opens/closes; without it is a leaf
 * (a problem) that calls `onSelect` when clicked.
 */
export function ItemSideBar({
  label,
  suffix = "",
  isSelected = false,
  onSelect,
  defaultOpen = false,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const isLeaf = children === undefined;

  return (
    <li>
      <button
        className={
          (isSelected ? "sidebaritem-selected" : "sidebaritem-item") +
          " cursor-pointer"
        }
        onClick={() => (isLeaf ? onSelect?.() : setOpen((prev) => !prev))}
      >
        {label + suffix}
        {!isLeaf && (
          <GoChevronDown
            className={
              open ? "size-6 transition rotate-180" : "size-6 transition"
            }
          />
        )}
      </button>
      {!isLeaf && open && (
        <ul className="ml-4 max-w-full overflow-x-hidden">{children}</ul>
      )}
    </li>
  );
}
