// league-be's sort parameter: a field name, with a leading '-' for descending.
export type SortValue<F extends string> = F | `-${F}`;

export type SortDirection = 'ascending' | 'descending';

// The direction `field` is sorted in, or null when the list is sorted by another field.
export const getSortDirection = <F extends string>(
  sort: string,
  field: F,
): SortDirection | null => {
  if (sort === field) {
    return 'ascending';
  }

  if (sort === `-${field}`) {
    return 'descending';
  }

  return null;
};

// A column header click: flips the active column, or starts another in its natural order,
// highest first for the fields in `descendingFirst` (counts, levels, dates "newest").
export const getNextSort = <F extends string>(
  sort: string,
  field: F,
  descendingFirst: ReadonlySet<F>,
): SortValue<F> => {
  const direction = getSortDirection(sort, field);

  if (direction === 'ascending') {
    return `-${field}`;
  }

  if (direction === 'descending') {
    return field;
  }

  return descendingFirst.has(field) ? `-${field}` : field;
};
