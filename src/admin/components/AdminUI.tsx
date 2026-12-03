import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  AlertCircle,
  Inbox,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (
    ['active', 'approved', 'verified', 'delivered', 'success', 'completed', 'enabled', 'resolved', 'paid', 'online', 'processed'].includes(s)
  ) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (
    ['pending', 'processing', 'in progress', 'assigned', 'accepted', 'ready for pickup', 'picked up', 'on the way', 'new', 'medium'].includes(s)
  ) {
    cls = 'bg-amber-50 text-amber-800 border-amber-200';
  } else if (
    ['blocked', 'rejected', 'cancelled', 'failed', 'inactive', 'disabled', 'offline', 'high', 'refunded', 'open'].includes(s)
  ) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
};

export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  icon: React.ElementType;
  accent?: 'purple' | 'gold' | 'emerald' | 'rose' | 'sky';
}> = ({ title, value, subtitle, trend, icon: Icon, accent = 'purple' }) => {
  const accentMap = {
    purple: 'bg-brand-50 text-brand-700',
    gold: 'bg-gold-100 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
    sky: 'bg-sky-50 text-sky-700',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 truncate">{title}</p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accentMap[accent]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-500 truncate">{subtitle}</span>
          {trend && <span className="font-extrabold text-emerald-600 shrink-0">{trend}</span>}
        </div>
      )}
    </div>
  );
};

export const SubTabBar: React.FC<{
  tabs: { id: string; label: string; count?: number }[];
  activeTab: string;
  onChange: (id: string) => void;
}> = ({ tabs, activeTab, onChange }) => (
  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-slate-200/80">
    {tabs.map((t) => {
      const active = activeTab === t.id;
      return (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-all -mb-[1px] ${
            active
              ? 'border-brand-700 text-brand-800 bg-brand-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-brand-700'
          }`}
        >
          <span>{t.label}</span>
          {typeof t.count === 'number' && (
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                active ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  searchFilter,
  pageSize = 6,
  toolbarExtra,
  emptyTitle = 'No matching records found',
}: {
  data: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  pageSize?: number;
  toolbarExtra?: React.ReactNode;
  emptyTitle?: string;
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const filtered = useMemo(() => {
    let list = data;
    if (query.trim() && searchFilter) {
      const q = query.trim().toLowerCase();
      list = list.filter((row) => searchFilter(row, q));
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.sortValue) {
        list = [...list].sort((a, b) => {
          const va = col.sortValue!(a);
          const vb = col.sortValue!(b);
          if (typeof va === 'number' && typeof vb === 'number') {
            return sortDir === 'asc' ? va - vb : vb - va;
          }
          return sortDir === 'asc'
            ? String(va).localeCompare(String(vb))
            : String(vb).localeCompare(String(va));
        });
      }
    }
    return list;
  }, [data, query, searchFilter, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageData = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            className="w-full bg-slate-50 border border-slate-200 focus:border-brand-600 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm outline-none transition-all"
          />
        </div>
        {toolbarExtra && <div className="flex flex-wrap items-center gap-2">{toolbarExtra}</div>}
      </div>

      {/* Table */}
      {pageData.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-6 h-6" />
          </div>
          <p className="text-sm font-extrabold text-slate-900">{emptyTitle}</p>
          <p className="text-xs text-slate-500 mt-1">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 whitespace-nowrap ${
                      col.className || ''
                    }`}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-brand-700"
                      >
                        {col.header}
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {pageData.map((row, idx) => (
                <tr key={idx} className="hover:bg-brand-50/25 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong>{pageData.length}</strong> of <strong>{filtered.length}</strong> entries
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-brand-50"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2.5 font-bold text-slate-700">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-brand-50"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export const ModalDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, maxWidth = 'max-w-xl', children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div
        className={`bg-white rounded-3xl ${maxWidth} w-full shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC = () => {
  const { confirmDialog, closeConfirm } = useAdmin();
  if (!confirmDialog || !confirmDialog.open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              confirmDialog.tone === 'danger'
                ? 'bg-rose-100 text-rose-600'
                : 'bg-brand-100 text-brand-700'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">{confirmDialog.title}</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{confirmDialog.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={closeConfirm}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              confirmDialog.onConfirm();
              closeConfirm();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${
              confirmDialog.tone === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-brand-700 hover:bg-brand-800'
            }`}
          >
            {confirmDialog.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const AdminToastContainer: React.FC = () => {
  const { toasts } = useAdmin();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.type === 'error' ? AlertCircle : t.type === 'info' ? Info : CheckCircle2;
        const bg =
          t.type === 'error'
            ? 'bg-rose-950 border-rose-700'
            : t.type === 'info'
            ? 'bg-slate-900 border-slate-700'
            : 'bg-brand-900 border-brand-600';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border text-white text-xs sm:text-sm font-semibold shadow-xl ${bg}`}
          >
            <Icon className="w-4 h-4 text-gold-400 shrink-0" />
            <span>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
};

export const MiniBarChart: React.FC<{
  title: string;
  subtitle?: string;
  items: { label: string; value: number; display: string }[];
}> = ({ title, subtitle, items }) => {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
      <div>
        <h3 className="text-sm font-extrabold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex items-end justify-between gap-2 h-44 pt-4">
        {items.map((item) => {
          const hPct = Math.max(10, Math.round((item.value / max) * 100));
          return (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[10px] font-bold text-slate-600 tabular-nums">
                {item.display}
              </span>
              <div className="w-full max-w-[34px] flex-1 flex items-end">
                <div
                  style={{ height: `${hPct}%` }}
                  className="w-full rounded-t-xl bg-gradient-to-t from-brand-800 via-brand-600 to-purple-400 hover:from-gold-500 hover:to-gold-300 transition-all"
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-500 truncate max-w-full">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ImageUploadField: React.FC<{
  label?: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
}> = ({ label = 'Image', value, onChange, helperText = 'PNG, JPG, WEBP up to 5 MB' }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, etc.).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setFileName('');
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="text-[11px] font-bold text-rose-600 hover:underline"
          >
            Remove
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-3 transition-colors flex items-center gap-3.5 ${
          dragging
            ? 'border-brand-600 bg-brand-50/60'
            : 'border-slate-200 hover:border-brand-400 bg-slate-50/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-400" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-bold shadow-xs">
            <Upload className="w-3.5 h-3.5" />
            {value ? 'Change Image' : 'Upload Image'}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">
            {fileName ? `Selected: ${fileName}` : `Click to browse or drag & drop • ${helperText}`}
          </p>
        </div>
      </div>

      <input
        type="text"
        placeholder="Or paste an image URL..."
        value={value.startsWith('data:') ? '' : value}
        onChange={(e) => {
          setFileName('');
          setError('');
          onChange(e.target.value);
        }}
        className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 focus:border-brand-600 outline-none"
      />
      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
};

export function exportToCsv(filename: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
