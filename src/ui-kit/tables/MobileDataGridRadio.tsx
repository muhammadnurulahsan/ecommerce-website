import { Row } from '@tanstack/react-table';
import { RadioInput } from '../inputs';

export const MobileDataGridRadio = <T,>({ row }: { row: Row<T> }) => {
  const selected = row.getIsSelected();

  return (
    <RadioInput
      checked={selected}
      onChange={row.getToggleSelectedHandler()}
      disabled={!row.getCanSelect()}
      inputProps={{
        'aria-label': `Select row ${row.id}`,
      }}
    />
  );
};
