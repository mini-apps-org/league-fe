import { createContext, use } from 'react';

import type { RowSelection } from './useRowSelection';
import type { TableState } from './useTableState';
import type { TableViewState } from './useTableView';

export interface DataTableContextValue {
  state: TableState;
  view: TableViewState;
  selection: RowSelection;
}

export const DataTableContext = createContext<DataTableContextValue | null>(null);

export const useDataTable = (): DataTableContextValue => {
  const value = use(DataTableContext);

  if (value === null) {
    throw new Error('useDataTable must be used inside <DataTableProvider>.');
  }

  return value;
};
