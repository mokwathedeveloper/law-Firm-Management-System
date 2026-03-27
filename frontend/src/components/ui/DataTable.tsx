import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Search, ListFilter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from './input';
import { Button } from './button';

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
  // Server-side pagination support
  serverSide?: boolean;
  totalCount?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  loading?: boolean;
}

export function DataTable<T extends { id: string }>({ 
  columns, 
  data, 
  onRowClick, 
  emptyMessage,
  searchPlaceholder,
  searchKey,
  serverSide = false,
  totalCount,
  page: externalPage,
  pageSize: externalPageSize = 10,
  onPageChange,
  loading = false
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [internalPage, setInternalPage] = useState(1);
  
  const page = serverSide ? (externalPage || 1) : internalPage;
  const pageSize = serverSide ? (externalPageSize || 10) : 10;

  const handlePageChange = (newPage: number) => {
    if (serverSide) {
      onPageChange?.(newPage);
    } else {
      setInternalPage(newPage);
    }
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const processedData = useMemo(() => {
    if (serverSide) return data;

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
  }, [data, searchTerm, searchKey, sortKey, sortOrder, serverSide]);

  const paginatedData = useMemo(() => {
    if (serverSide) return processedData;
    const start = (page - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, page, pageSize, serverSide]);

  const finalTotalCount = serverSide ? (totalCount || 0) : processedData.length;
  const totalPages = Math.ceil(finalTotalCount / pageSize);

  return (
    <div className="space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 px-6">
        {searchKey && (
          <div className="w-full lg:max-w-2xl">
            <Input 
              icon={Search}
              placeholder={searchPlaceholder || "Filter master registry..."}
              value={searchTerm}
              onChange={(e) => { 
                setSearchTerm(e.target.value); 
                if (!serverSide) setInternalPage(1); 
              }}
              className="text-[11px] uppercase tracking-[0.2em] font-black h-16"
            />
          </div>
        )}
        
        <div className="flex items-center gap-4">
          <Button variant="outline" size="xl" className="rounded-[1.75rem] h-16 px-8 border-slate-200/60 shadow-sm" icon={ListFilter}>
            Filters
          </Button>
          <Button variant="outline" size="xl" className="rounded-[1.75rem] h-16 w-16 px-0 border-slate-200/60 shadow-sm" icon={SlidersHorizontal} />
        </div>
      </div>

      <div className={cn(
        "relative overflow-hidden rounded-[3.5rem] border border-white/50 bg-white/70 backdrop-blur-3xl shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] group transition-all duration-700 hover:shadow-[0_60px_120px_-30px_rgba(0,0,0,0.12)]",
        loading && "opacity-60 pointer-events-none"
      )}>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead>
              <tr className="bg-slate-50/30">
                {columns.map(col => (
                  <th 
                    key={String(col.key)} 
                    onClick={() => col.sortable && handleSort(String(col.key))}
                    className={cn(
                      "px-10 py-8 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 select-none transition-all border-b border-slate-100/50",
                      col.sortable && 'cursor-pointer hover:bg-slate-100/50 hover:text-slate-950',
                      col.className
                    )}
                  >
                    <div className="flex items-center gap-4">
                      {col.header}
                      {col.sortable && (
                        <div className="flex flex-col opacity-20 group-hover:opacity-100 transition-opacity">
                          {sortKey === col.key ? (
                            sortOrder === 'asc' ? <ChevronUp size={16} strokeWidth={3} className="text-slate-950" /> : <ChevronDown size={16} strokeWidth={3} className="text-slate-950" />
                          ) : (
                            <ArrowUpDown size={14} strokeWidth={3} />
                          )}
                        </div>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              <AnimatePresence mode="popLayout">
                {paginatedData.length === 0 && !loading ? (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={columns.length} className="px-10 py-40 text-center">
                      <div className="flex flex-col items-center gap-8">
                        <div className="w-24 h-24 rounded-[3.5rem] bg-slate-50/50 flex items-center justify-center border border-slate-100 shadow-inner group-hover:rotate-12 transition-transform backdrop-blur-sm">
                          <Search size={36} strokeWidth={1.5} className="text-slate-200" />
                        </div>
                        <div className="space-y-3">
                          <p className="text-2xl font-black text-slate-900 tracking-tight font-serif-organic italic">{emptyMessage ?? 'Registry Silent'}</p>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">No matching records indexed in the master directory.</p>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  paginatedData.map((row, i) => (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.5, ease: "easeOut" }}
                      onClick={() => onRowClick?.(row)}
                      className={cn(
                        'group cursor-pointer transition-all duration-500 relative',
                        onRowClick ? 'hover:bg-slate-50/50' : ''
                      )}
                    >
                      {columns.map((col, colIdx) => (
                        <td key={String(col.key)} className={cn(
                          'px-10 py-7 text-sm font-bold text-slate-600 transition-all duration-500 tracking-tight', 
                          colIdx === 0 && 'group-hover:translate-x-3 group-hover:text-slate-950',
                          col.className
                        )}>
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
        <div className="flex flex-col sm:flex-row items-center justify-between gap-8 px-8 pt-6">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">
            Registry Index <span className="text-slate-950 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">{page}</span> of <span className="text-slate-950 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">{totalPages}</span> 
            <span className="mx-6 opacity-20">|</span> 
            Total <span className="text-slate-950 font-black">{finalTotalCount}</span> Results
          </p>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline"
              size="icon"
              disabled={page === 1 || loading}
              onClick={() => handlePageChange(page - 1)}
              className="h-14 w-14 rounded-2xl border-slate-200/60 shadow-sm"
              icon={ChevronLeft}
            />
            <div className="flex items-center gap-2.5 bg-slate-100/30 p-2 rounded-[1.75rem] border border-slate-200/60 shadow-inner backdrop-blur-md">
              {Array.from({ length: totalPages }).map((_, i) => {
                if (totalPages > 7 && i > 1 && i < totalPages - 2 && Math.abs(i + 1 - page) > 1) {
                  if (i === 2 || i === totalPages - 3) return <span key={i} className="px-2 text-slate-300 font-black">...</span>;
                  return null;
                }
                return (
                  <button
                    key={i}
                    onClick={() => handlePageChange(i + 1)}
                    disabled={loading}
                    className={cn(
                      "w-10 h-10 rounded-2xl text-[10px] font-black transition-all duration-500 uppercase tracking-tighter",
                      page === i + 1 
                        ? "bg-slate-950 text-white shadow-xl scale-110 -rotate-2" 
                        : "text-slate-400 hover:text-slate-950 hover:bg-white/50",
                      loading && "cursor-not-allowed opacity-50"
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <Button 
              variant="outline"
              size="icon"
              disabled={page === totalPages || loading}
              onClick={() => handlePageChange(page + 1)}
              className="h-14 w-14 rounded-2xl border-slate-200/60 shadow-sm"
              icon={ChevronRight}
            />
          </div>
        </div>
      )}
    </div>
  );
}
