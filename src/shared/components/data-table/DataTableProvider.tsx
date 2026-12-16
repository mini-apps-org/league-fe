import type { ReactNode } from 'react';

import { DataTableContext } from './data-table.context';
import type { TableFilters } from './table-params';
import { useRowSelection } from './useRowSelection';
import type { TableState } from './useTableState';
import { useTableView } from './useTableView';

interface DataTableProviderProps<F extends TableFilters, S extends string> {
  state: TableState<F, S>;
  tableId: string;
  hasCards: boolean;
  children: ReactNode;
}

export const DataTableProvider = <F extends TableFilters, S extends string>({
  state,
  tableId,
  hasCards,
  children,
}: DataTableProviderProps<F, S>) => {
  const view = useTableView(tableId, hasCards);
  const selection = useRowSelection(state.paging.listKey);

  return <DataTableContext value={{ state, view, selection }}>{children}</DataTableContext>;
};
