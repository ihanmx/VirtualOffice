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
  /** `cards` = tinted rows with gaps (attendance), `lines` = white rows with dividers (members). */
  variant?: 'cards' | 'lines'
  /** Makes rows clickable (mouse + Enter/Space). */
  onRowClick?: (row: T) => void
  /** Highlighted row (e.g. the one shown in a side panel). */
  selectedRowId?: string
  className?: string
  /** Classes for the <table> (e.g. a smaller `min-w-*` in a narrow column). */
  tableClassName?: string
  /** Classes for one row (e.g. a row still being saved). */
  rowClassName?: (row: T) => string | undefined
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
  variant = 'cards',
  onRowClick,
  selectedRowId,
  className,
  tableClassName,
  rowClassName,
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
  const cards = variant === 'cards'

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table
        aria-label={label}
        className={cn(
          'w-full min-w-240 border-separate text-start',
          cards ? 'border-spacing-y-2' : 'border-spacing-0',
          tableClassName,
        )}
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
                      'bg-surface-tint px-3 py-3 text-start text-body-4 font-normal text-fg-slate',
                      index === 0 && cn('rounded-s-12', cards ? 'ps-5' : 'ps-4'),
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
          {table.getRowModel().rows.map((row) => {
            const selected = row.id === selectedRowId
            return (
              <tr
                key={row.id}
                aria-selected={onRowClick ? selected : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick && (() => onRowClick(row.original))}
                onKeyDown={
                  onRowClick &&
                  ((event) => {
                    if (event.target !== event.currentTarget) return
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onRowClick(row.original)
                    }
                  })
                }
                className={cn(
                  onRowClick &&
                    'cursor-pointer focus-visible:outline-2 focus-visible:outline-line-focused',
                  rowClassName?.(row.original),
                )}
              >
                {row.getVisibleCells().map((cell, index, cells) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'px-3 text-body-3 whitespace-nowrap text-fg-default',
                      cards ? 'py-3' : 'py-3.5',
                      selected
                        ? 'bg-surface-primary'
                        : cards
                          ? 'bg-surface-tint'
                          : 'border-b border-line-subtle',
                      (cards || selected) && index === 0 && 'rounded-s-12',
                      (cards || selected) && index === cells.length - 1 && 'rounded-e-12',
                      index === 0 && (cards ? 'ps-5' : 'ps-4'),
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            )
          })}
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
