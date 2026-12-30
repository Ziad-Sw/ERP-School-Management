'use client';

import { cn } from '@/lib/utils';

export type ScheduleGridColumn = {
  id: string;
  label: string;
};

export type ScheduleGridRow = {
  id: string;
  label: string;
};

export type ScheduleGridCell = {
  /** Set when the entry stands for a stored record that can be edited. */
  id?: string;
  columnId: string;
  rowId: string;
  label?: string;
  sublabel?: string;
  /** A clock window such as 08:00 - 09:30, always drawn left to right. */
  time?: string;
  /** Draws the entry as a filled exam pill instead of plain text. */
  tone?: 'exam' | 'revision';
};

/**
 * The weekly table shared by الجدول الدراسي and الامتحانات: one column per period
 * plus the break column, one row per day. Both modules pass their own columns,
 * rows and cells, so the grid carries no data of its own.
 */
export function ScheduleGrid({
  columns,
  rows,
  cells,
  caption,
  className,
  dayColumnLabel,
  selectedRowId,
  selectedCell,
  onSelectCell,
  onSelectEntry,
}: {
  columns: ScheduleGridColumn[];
  rows: ScheduleGridRow[];
  cells: ScheduleGridCell[];
  caption: string;
  /** The page owns how much of the column the grid takes. */
  className?: string;
  /** Read out for the day column's empty header cell. */
  dayColumnLabel?: string;
  /** The row of the picked day, drawn as the active row. */
  selectedRowId?: string | null;
  /** The picked slot, drawn with a ring. */
  selectedCell?: { rowId: string; columnId: string } | null;
  /** Makes every cell a slot the page can pick a day and a period from. */
  onSelectCell?: (rowId: string, columnId: string) => void;
  /** Opens an existing entry for editing, instead of picking its slot. */
  onSelectEntry?: (cell: ScheduleGridCell) => void;
}) {
  const cellsFor = (columnId: string, rowId: string) =>
    cells.filter((cell) => cell.columnId === columnId && cell.rowId === rowId);

  return (
    <div className={cn('min-w-0 flex-1 overflow-auto rounded-lg-2 border border-form-box-border bg-white', className)}>
      {/* The artboard lays the table out left to right: the break column first,
          the periods in order, then the day column at the far end. */}
      <table dir="ltr" className="h-full w-full border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className="border border-form-box-border bg-card-background px-3 py-4 text-center text-sm font-bold text-text-color"
              >
                {column.label}
              </th>
            ))}
            {/* The day column closes the table; the artboard leaves its header empty. */}
            <th
              scope="col"
              className="border border-form-box-border bg-card-background px-3 py-4"
            >
              <span className="sr-only">{dayColumnLabel}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={cn(selectedRowId === row.id && 'bg-alpha-brand-16')}>
              {columns.map((column) => {
                const entries = cellsFor(column.id, row.id);

                const isSelected =
                  selectedCell?.rowId === row.id && selectedCell?.columnId === column.id;

                return (
                  <td
                    key={column.id}
                    role={onSelectCell ? 'button' : undefined}
                    tabIndex={onSelectCell ? 0 : undefined}
                    aria-pressed={onSelectCell ? isSelected : undefined}
                    aria-label={onSelectCell ? `${row.label} ${column.label}` : undefined}
                    onClick={onSelectCell ? () => onSelectCell(row.id, column.id) : undefined}
                    onKeyDown={
                      onSelectCell
                        ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              onSelectCell(row.id, column.id);
                            }
                          }
                        : undefined
                    }
                    className={cn(
                      'h-[4.4rem] border border-form-box-border px-3 py-2 align-middle text-start text-sm text-gray',
                      onSelectCell && 'cursor-pointer hover:bg-alpha-brand-16',
                      isSelected && 'ring-2 ring-brand-500 ring-inset'
                    )}
                  >
                    {
                      <div className="flex flex-col gap-1">
                        {entries.map((entry, entryIndex) => (
                          <div
                            key={`${entry.label}-${entryIndex}`}
                            role={onSelectEntry && entry.id ? 'button' : undefined}
                            tabIndex={onSelectEntry && entry.id ? 0 : undefined}
                            onClick={
                              onSelectEntry && entry.id
                                ? (event) => {
                                    event.stopPropagation();
                                    onSelectEntry(entry);
                                  }
                                : undefined
                            }
                            onKeyDown={
                              onSelectEntry && entry.id
                                ? (event) => {
                                    if (event.key === 'Enter' || event.key === ' ') {
                                      event.preventDefault();
                                      event.stopPropagation();
                                      onSelectEntry(entry);
                                    }
                                  }
                                : undefined
                            }
                            className={cn(
                              'rounded-md px-1.5 py-1',
                              entry.tone === 'exam' && 'bg-alpha-brand-16',
                              entry.tone === 'revision' && 'bg-otp-error-fill',
                              onSelectEntry && entry.id && 'cursor-pointer hover:brightness-95'
                            )}
                          >
                            <span className="block text-sm text-text-color">{entry.label}</span>
                            {entry.sublabel ? (
                              <span className="block text-xs text-gray">{entry.sublabel}</span>
                            ) : null}
                            {entry.time ? (
                              <span dir="ltr" className="block text-xs text-gray">
                                {entry.time}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    }
                  </td>
                );
              })}

              {/* The day column: the row's own name, and a slot of its own to pick. */}
              <td
                role={onSelectCell ? 'button' : undefined}
                tabIndex={onSelectCell ? 0 : undefined}
                aria-pressed={onSelectCell ? selectedRowId === row.id : undefined}
                aria-label={row.label}
                onClick={onSelectCell ? () => onSelectCell(row.id, columns[0]?.id ?? '') : undefined}
                className={cn(
                  'h-[4.4rem] border border-form-box-border px-3 py-2 text-center align-middle text-lg font-bold text-text-color',
                  onSelectCell && 'cursor-pointer hover:bg-alpha-brand-16'
                )}
              >
                {row.label}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
