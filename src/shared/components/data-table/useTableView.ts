import { useState } from 'react';

import { useIsMobile } from '@/shared/hooks/useMobile';

import type { TableView } from './types';

export interface TableViewState {
  view: TableView;
  canSwitchView: boolean;
  setView: (view: TableView) => void;
}

const getStorageKey = (tableId: string): string => {
  return `table-view:${tableId}`;
};

const readStoredView = (tableId: string): TableView => {
  return localStorage.getItem(getStorageKey(tableId)) === 'cards' ? 'cards' : 'table';
};

export const useTableView = (tableId: string, hasCards: boolean): TableViewState => {
  const isMobile = useIsMobile();
  const [preferredView, setPreferredView] = useState<TableView>(() => {
    return readStoredView(tableId);
  });

  const setView = (view: TableView): void => {
    localStorage.setItem(getStorageKey(tableId), view);
    setPreferredView(view);
  };

  if (!hasCards) {
    return { view: 'table', canSwitchView: false, setView };
  }

  if (isMobile) {
    return { view: 'cards', canSwitchView: false, setView };
  }

  return { view: preferredView, canSwitchView: true, setView };
};
