import { useState } from 'react';

export interface RowSelection {
  selectedIds: ReadonlySet<string>;
  toggle: (id: string) => void;
  setMany: (ids: readonly string[], isSelected: boolean) => void;
  replace: (ids: readonly string[]) => void;
  clear: () => void;
}

interface SelectionState {
  filterKey: string;
  ids: ReadonlySet<string>;
}

// Kept across pages of one list; a new search, filter or sort starts empty, since the rows
// picked may no longer be on screen.
export const useRowSelection = (filterKey: string): RowSelection => {
  const [selection, setSelection] = useState<SelectionState>({ filterKey, ids: new Set() });
  const selectedIds = selection.filterKey === filterKey ? selection.ids : new Set<string>();

  const toggle = (id: string): void => {
    const next = new Set(selectedIds);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    setSelection({ filterKey, ids: next });
  };

  const setMany = (ids: readonly string[], isSelected: boolean): void => {
    const next = new Set(selectedIds);
    ids.forEach((id) => {
      if (isSelected) {
        next.add(id);
      } else {
        next.delete(id);
      }
    });
    setSelection({ filterKey, ids: next });
  };

  const replace = (ids: readonly string[]): void => {
    setSelection({ filterKey, ids: new Set(ids) });
  };

  const clear = (): void => {
    setSelection({ filterKey, ids: new Set() });
  };

  return { selectedIds, toggle, setMany, replace, clear };
};
