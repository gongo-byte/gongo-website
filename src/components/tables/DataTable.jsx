import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  Filter,
} from 'lucide-react';
import { EmptyState, ErrorState, Skeleton } from '../common/EmptyState';
import { Input } from '../common/Input';
import { Select } from '../common/Input';
import { cn } from '../../utils/cn';

export function DataTable({
  columns,
  data = [],
  total = 0,
  page = 1,
  limit = 10,
  onPageChange,
  onLimitChange,
  onSearchChange,
  searchValue,
  onSortChange,
  sortBy,
  sortOrder = 'desc',
  searchPlaceholder = 'Search records...',
  filterSlot,
  isLoading = false,
  loading = false,
  isError = false,
  onRetry,
  emptyTitle,
  emptyDescription,
  onRowClick,
}) {
  const isTableLoading = isLoading || loading;
  const [localSearch, setLocalSearch] = useState(searchValue !== undefined ? searchValue : '');

  useEffect(() => {
    if (searchValue !== undefined) {
      setLocalSearch(searchValue);
    }
  }, [searchValue]);

  const handleSearch = (e) => {
    const val = e.target.value;
    setLocalSearch(val);
    if (onSearchChange) {
      onSearchChange(val);
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="w-full bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-sm overflow-hidden flex flex-col">
      {/* Top Bar: Search & Filters */}
      {(onSearchChange || filterSlot) && (
        <div className="p-4 border-b border-gray-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3 bg-gray-50/50 dark:bg-dark-card/50">
          {onSearchChange && (
            <div className="w-full sm:w-72">
              <Input
                placeholder={searchPlaceholder}
                value={localSearch}
                onChange={handleSearch}
                icon={Search}
                className="bg-white dark:bg-dark-elevated text-xs py-1.5"
              />
            </div>
          )}

          {filterSlot && (
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {filterSlot}
            </div>
          )}
        </div>
      )}

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
          <thead className="bg-gray-100/70 dark:bg-dark-elevated/70 text-xs uppercase font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-dark-border select-none">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key || col.accessor}
                  scope="col"
                  onClick={() => col.sortable && onSortChange && onSortChange(col.accessor)}
                  className={cn(
                    'px-4 py-3.5 tracking-wider',
                    col.sortable && 'cursor-pointer hover:text-brand-500 transition-colors',
                    col.align === 'right' ? 'text-right' : 'text-left',
                    col.className
                  )}
                >
                  <div
                    className={cn(
                      'inline-flex items-center gap-1.5',
                      col.align === 'right' && 'justify-end w-full'
                    )}
                  >
                    <span>{col.header}</span>
                    {col.sortable && (
                      <ArrowUpDown
                        className={cn(
                          'w-3.5 h-3.5 transition-colors',
                          sortBy === col.accessor
                            ? 'text-brand-500'
                            : 'text-gray-400 opacity-60'
                        )}
                      />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
            {isTableLoading ? (
              Array.from({ length: limit > 5 ? 5 : limit }).map((_, rIdx) => (
                <tr key={rIdx}>
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="px-4 py-4">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td colSpan={columns.length} className="p-8">
                  <ErrorState onRetry={onRetry} />
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8">
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={row.id || rowIdx}
                  onClick={(e) => {
                    if (onRowClick) {
                      if (e.target.closest('button, a, input, select, textarea, [data-prevent-row-click]')) {
                        return;
                      }
                      onRowClick(row);
                    }
                  }}
                  className={cn(
                    'hover:bg-gray-50/70 dark:hover:bg-dark-hover/40 transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-brand-500/5 dark:hover:bg-brand-500/10'
                  )}
                >
                  {columns.map((col) => {
                    const value = col.accessor ? row[col.accessor] : undefined;
                    return (
                      <td
                        key={col.key || col.accessor}
                        className={cn(
                          'px-4 py-3.5 whitespace-nowrap text-sm text-gray-700 dark:text-gray-200',
                          col.align === 'right' ? 'text-right' : 'text-left',
                          col.cellClassName
                        )}
                      >
                        {col.cell ? col.cell({ row, value, index: rowIdx }) : value ?? '—'}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!isTableLoading && !isError && total > 0 && (
        <div className="p-4 border-t border-gray-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400 bg-gray-50/30 dark:bg-dark-card/30">
          <div className="flex items-center gap-2">
            <span>Showing</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {Math.min((page - 1) * limit + 1, total)}
            </span>
            <span>to</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {Math.min(page * limit, total)}
            </span>
            <span>of</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">{total}</span>
            <span>results</span>
          </div>

          <div className="flex items-center gap-4">
            {onLimitChange && (
              <div className="flex items-center gap-1.5">
                <span>Per page:</span>
                <select
                  value={limit}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded px-2 py-1 text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  {[10, 20, 50, 100].map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => onPageChange && onPageChange(page - 1)}
                className="p-1.5 rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-dark-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-medium">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => onPageChange && onPageChange(page + 1)}
                className="p-1.5 rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-dark-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
