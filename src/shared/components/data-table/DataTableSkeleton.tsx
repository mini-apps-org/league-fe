import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

import type { TableView } from './types';

interface DataTableSkeletonProps {
  view: TableView;
  columnCount: number;
}

const SKELETON_ROW_COUNT = 5;

const getIndexes = (count: number): number[] => {
  return [...Array(count).keys()];
};

const SKELETON_ROWS = getIndexes(SKELETON_ROW_COUNT);

export const DataTableSkeleton = ({ view, columnCount }: DataTableSkeletonProps) => {
  const columns = getIndexes(columnCount);

  if (view === 'cards') {
    return (
      <ul aria-busy className="grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-3">
        {SKELETON_ROWS.map((row) => (
          <li key={row} className="flex flex-col gap-2 rounded-card border border-border p-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Table aria-busy>
      <TableBody>
        {SKELETON_ROWS.map((row) => (
          <TableRow key={row}>
            {columns.map((column) => (
              <TableCell key={column}>
                <Skeleton className="h-4 w-full max-w-32" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
