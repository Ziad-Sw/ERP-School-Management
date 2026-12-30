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
}: {
  columns: ScheduleGridColumn[];
  rows: ScheduleGridRow[];
  cells: ScheduleGridCell[];
  caption: string;
  /** The page owns how much of the column the grid takes. */
  className?: string;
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
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column, index) => {
                const entries = cellsFor(column.id, row.id);
                const isDayColumn = index === columns.length - 1;

                return (
                  <td
                    key={column.id}
                    className={cn(
                      'h-[4.4rem] border border-form-box-border px-3 py-2 align-middle',
                      isDayColumn
                        ? 'text-center text-lg font-bold text-text-color'
                        : 'text-start text-sm text-gray'
                    )}
                  >
                    {isDayColumn ? (
                      row.label
                    ) : (
                      <div className="flex flex-col gap-1">
                        {entries.map((entry, entryIndex) => (
                          <div
                            key={`${entry.label}-${entryIndex}`}
                            className={cn(
                              'rounded-md px-1.5 py-1',
                              entry.tone === 'exam' && 'bg-alpha-brand-16',
                              entry.tone === 'revision' && 'bg-otp-error-fill'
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
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
