import type { ReactNode } from 'react';

import type { SortOption } from '../types';
import { SortSelect } from './SortSelect';
import { TableSearch } from './TableSearch';
import { ViewToggle } from './ViewToggle';

interface TableToolbarProps {
  searchPlaceholder?: string;
  filters?: ReactNode;
  sortOptions: SortOption[];
}

export const TableToolbar = ({ searchPlaceholder, filters, sortOptions }: TableToolbarProps) => {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="md:min-w-0 md:flex-2">
        <TableSearch placeholder={searchPlaceholder} />
      </div>
      {filters !== undefined && (
        <div className="grid gap-3 sm:grid-cols-2 md:flex md:flex-3 md:*:min-w-0 md:*:flex-1">
          {filters}
        </div>
      )}
      <div className="flex items-center gap-3 md:w-56">
        <div className="min-w-0 flex-1">
          <SortSelect options={sortOptions} />
        </div>
        <ViewToggle />
      </div>
    </div>
  );
};
