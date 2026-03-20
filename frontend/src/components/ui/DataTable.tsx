'use client';
import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  searchPlaceholder?: string;
  searchKey?: keyof T;
}

export function DataTable<T extends { id: string }>({ 
  columns, 
  data, 
  onRowClick, 
  emptyMessage,
  searchPlaceholder,
  searchKey
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchKey] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const filteredData = useMemo(() => {
    let result = [...data];
    if (searchTerm && searchKey) {
      result = result.filter(item => 
        String(item[searchKey]).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (sortKey) {
      result.sort((a, b) => {
        const aVal = (a as any)[sortKey];
        const bVal = (b as any)[sortKey];
        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [data, searchTerm, searchKey, sortKey, sortOrder]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, page]);

  const totalPages = Math.ceil(filteredData.length / pageSize);

  return (
    <div className="space-y-4">
      {searchKey && (
        <div className="relative group max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors" />
          <input 
            className="input pl-10 h-9"
            placeholder={searchPlaceholder || "Search..."}
            value={searchTerm}
            onChange={(e) => { setSearchKey(e.target.value); setPage(1); }}
          />
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <table className="table-modern">
          <thead>
            <tr>
              {columns.map(col => (
                <th 
                  key={String(col.key)} 
                  onClick={() => col.sortable && handleSort(String(col.key))}
                  className={cn(
                    col.sortable && 'cursor-pointer hover:text-slate-900 transition-colors select-none',
                    col.className
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && sortKey === col.key && (
                      sortOrder === 'asc' ? <ChevronUp size={12} className="text-accent" /> : <ChevronDown size={12} className="text-accent" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center text-slate-400 font-medium">
                  {emptyMessage ?? 'No records found'}
                </td>
              </tr>
            ) : paginatedData.map(row => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'group cursor-pointer transition-all duration-150',
                  onRowClick ? 'hover:bg-slate-50/50' : ''
                )}
              >
                {columns.map(col => (
                  <td key={String(col.key)} className={cn('text-slate-600', col.className)}>
                    {col.render ? col.render(row) : String((row as any)[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <p className="text-xs text-slate-500 font-medium">
            Showing <span className="font-bold text-primary">{((page - 1) * pageSize) + 1}</span> to <span className="font-bold text-primary">{Math.min(page * pageSize, filteredData.length)}</span> of <span className="font-bold text-primary">{filteredData.length}</span> entries
          </p>
          <div className="flex items-center gap-1">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="p-1.5 rounded-md border border-border hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center gap-1 px-2">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={cn(
                    "w-8 h-8 rounded-md text-xs font-bold transition-all",
                    page === i + 1 ? "bg-accent text-primary-foreground shadow-sm" : "hover:bg-slate-100 text-slate-500"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="p-1.5 rounded-md border border-border hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
