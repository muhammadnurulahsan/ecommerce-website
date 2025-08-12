import { Row } from '@tanstack/table-core';
import { FormCheckbox } from '../inputs';

export const MobileDataGridCheckbox = <T,>({ row }: { row: Row<T> }) => {
  const selected = row.getIsSelected();

  return (
    <FormCheckbox
      checked={selected}
      indeterminate={!selected && row.getIsSomeSelected()}
      onChange={row.getToggleSelectedHandler()}
      disabled={!row.getCanSelect()}
      inputProps={{
        'aria-label': `Select row ${row.id}`,
      }}
    />
  );
};
