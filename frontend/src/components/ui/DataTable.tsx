'use client';
import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Search, ListFilter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [searchTerm, setSearchTerm] = useState('');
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
        {searchKey && (
          <div className="relative group w-full sm:max-w-md">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
              <Search size={18} strokeWidth={2.5} />
            </div>
            <input 
              className="w-full h-12 pl-12 pr-4 rounded-2xl border border-slate-200 bg-white/50 backdrop-blur-sm focus:bg-white focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all duration-300 font-medium placeholder:text-slate-400 text-sm shadow-sm"
              placeholder={searchPlaceholder || "Filter registry..."}
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            />
          </div>
        )}
        
        <div className="flex items-center gap-2">
          <button className="h-12 px-4 rounded-2xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all font-bold text-xs uppercase tracking-widest flex items-center gap-2 shadow-sm active:scale-95">
            <ListFilter size={16} strokeWidth={2.5} />
            Filter
          </button>
          <button className="h-12 px-4 rounded-2xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all font-bold text-xs uppercase tracking-widest flex items-center gap-2 shadow-sm active:scale-95">
            <SlidersHorizontal size={16} strokeWidth={2.5} />
            Options
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200/50 bg-white shadow-premium">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/30">
                {columns.map(col => (
                  <th 
                    key={String(col.key)} 
                    onClick={() => col.sortable && handleSort(String(col.key))}
                    className={cn(
                      "px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 select-none transition-all",
                      col.sortable && 'cursor-pointer hover:bg-slate-50 hover:text-slate-900',
                      col.className
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {col.header}
                      {col.sortable && (
                        <div className="flex flex-col opacity-30 group-hover:opacity-100 transition-opacity">
                          {sortKey === col.key ? (
                            sortOrder === 'asc' ? <ChevronUp size={12} strokeWidth={3} className="text-blue-600" /> : <ChevronDown size={12} strokeWidth={3} className="text-blue-600" />
                          ) : (
                            <ArrowUpDown size={12} strokeWidth={3} />
                          )}
                        </div>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence mode="popLayout">
                {paginatedData.length === 0 ? (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={columns.length} className="px-8 py-24 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-[2rem] bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner">
                          <Search size={24} className="text-slate-200" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 tracking-tight">{emptyMessage ?? 'No records found'}</p>
                          <p className="text-xs text-slate-400 font-medium mt-1">Refine your search parameters or add a new entry.</p>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  paginatedData.map((row, i) => (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => onRowClick?.(row)}
                      className={cn(
                        'group cursor-pointer transition-all duration-300',
                        onRowClick ? 'hover:bg-slate-50/80' : ''
                      )}
                    >
                      {columns.map(col => (
                        <td key={String(col.key)} className={cn('px-8 py-5 text-sm font-medium text-slate-600 transition-all group-hover:translate-x-1', col.className)}>
                          {col.render ? col.render(row) : String((row as any)[col.key] ?? '—')}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 pt-2">
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            Page <span className="text-slate-900">{page}</span> of <span className="text-slate-900">{totalPages}</span> 
            <span className="mx-3 opacity-20">|</span> 
            Total <span className="text-slate-900">{filteredData.length}</span> results
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="h-10 w-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-900 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current transition-all shadow-sm active:scale-90"
            >
              <ChevronLeft size={18} strokeWidth={2.5} />
            </button>
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100 shadow-inner">
              {Array.from({ length: totalPages }).map((_, i) => {
                // Show only first 3, last 3, and surrounding pages if many
                if (totalPages > 7 && i > 1 && i < totalPages - 2 && Math.abs(i + 1 - page) > 1) {
                  if (i === 2 || i === totalPages - 3) return <span key={i} className="px-1 text-slate-300">...</span>;
                  return null;
                }
                return (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={cn(
                      "w-8 h-8 rounded-lg text-xs font-black transition-all",
                      page === i + 1 
                        ? "bg-white text-slate-900 shadow-md scale-110" 
                        : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="h-10 w-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-900 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current transition-all shadow-sm active:scale-90"
            >
              <ChevronRight size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
