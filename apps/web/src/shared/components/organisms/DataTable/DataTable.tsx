import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface DataTableProps<T> {
  data: T[]
  columns: ColumnDef<T, unknown>[]
  getRowId: (row: T) => string
  /** Shown when `data` is empty. */
  empty?: ReactNode
  /** Accessible table name. */
  label: string
  className?: string
}

/**
 * Data table on TanStack Table v8 (headless) styled with design tokens.
 * Sortable columns: set `enableSorting: true` on the column (off by default).
 */
export function DataTable<T>({
  data,
  columns,
  getRowId,
  empty,
  label,
  className,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([])
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns non-memoizable functions by design.
  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: { sorting },
    onSortingChange: setSorting,
    enableSorting: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table
        aria-label={label}
        className="w-full min-w-240 border-separate border-spacing-y-2 text-start"
      >
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header, index) => {
                const sorted = header.column.getIsSorted()
                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(
                      'bg-background-primary px-3 py-3 text-start text-body-4 font-normal text-fg-slate',
                      index === 0 && 'rounded-s-12 ps-5',
                      index === group.headers.length - 1 && 'rounded-e-12',
                    )}
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-fg-default"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sorted === 'asc' && <ArrowUp aria-hidden="true" className="size-3" />}
                        {sorted === 'desc' && <ArrowDown aria-hidden="true" className="size-3" />}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell, index, cells) => (
                <td
                  key={cell.id}
                  className={cn(
                    'bg-background-primary/50 px-3 py-3 text-body-3 whitespace-nowrap text-fg-default',
                    index === 0 && 'rounded-s-12 ps-5',
                    index === cells.length - 1 && 'rounded-e-12',
                  )}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
          {table.getRowModel().rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="py-10 text-center text-body-2 text-fg-slate">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
