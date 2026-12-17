import React, { useMemo, useState } from 'react';
import {
  Download,
  Hash,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ELECTIVE_SUBJECTS, type Candidate } from '../types/exam';

interface CandidatesViewProps {
  candidates: Candidate[];
  onAddCandidate: () => void;
  onEditCandidate: (candidate: Candidate) => void;
  onDeleteCandidates: (ids: string[]) => void;
  onAutoGenerateSbd: () => void;
  onResetSampleData: () => void;
  onOpenImport: () => void;
  onExportRawExcel: () => void;
}

export const CandidatesView: React.FC<CandidatesViewProps> = ({
  candidates,
  onAddCandidate,
  onEditCandidate,
  onDeleteCandidates,
  onAutoGenerateSbd,
  onResetSampleData,
  onOpenImport,
  onExportRawExcel,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const classOptions = useMemo(() => {
    const set = new Set<string>();
    for (const c of candidates) {
      if (c.className) set.add(c.className);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((c) => {
      if (classFilter !== 'ALL' && c.className !== classFilter) return false;
      if (
        subjectFilter !== 'ALL' &&
        c.elective1 !== subjectFilter &&
        c.elective2 !== subjectFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.sbd.toLowerCase().includes(q) ||
        c.className.toLowerCase().includes(q) ||
        c.elective1.toLowerCase().includes(q) ||
        c.elective2.toLowerCase().includes(q)
      );
    });
  }, [candidates, searchQuery, classFilter, subjectFilter]);

  const allFilteredSelected =
    filteredCandidates.length > 0 &&
    filteredCandidates.every((c) => selectedIds.has(c.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const next = new Set(selectedIds);
      for (const c of filteredCandidates) next.delete(c.id);
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      for (const c of filteredCandidates) next.add(c.id);
      setSelectedIds(next);
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    onDeleteCandidates(Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 xl:flex-row xl:items-center dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Danh sách thí sinh dự thi
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Hiển thị <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-200">{filteredCandidates.length}</span> /{' '}
            <span className="font-mono tabular-nums">{candidates.length}</span> thí sinh
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-4 w-4" />
            Nhập từ Excel
          </button>
          <button
            type="button"
            onClick={onExportRawExcel}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4" />
            Xuất Excel
          </button>
          <button
            type="button"
            onClick={onAutoGenerateSbd}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Hash className="h-4 w-4" />
            Đánh lại SBD (A-Z)
          </button>
          <button
            type="button"
            onClick={onResetSampleData}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            Dữ liệu mẫu
          </button>
          <button
            type="button"
            onClick={onAddCandidate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Thêm thí sinh
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm theo SBD, họ và tên, lớp hoặc môn thi..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-4 pl-9 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          aria-label="Lọc theo lớp"
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <option value="ALL">Tất cả các lớp</option>
          {classOptions.map((cls) => (
            <option key={cls} value={cls}>
              Lớp {cls}
            </option>
          ))}
        </select>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Lọc theo môn tự chọn"
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <option value="ALL">Tất cả môn tự chọn</option>
          {ELECTIVE_SUBJECTS.map((sub) => (
            <option key={sub} value={sub}>
              Môn {sub}
            </option>
          ))}
        </select>

        {selectedIds.size > 0 && (
          <button
            type="button"
            onClick={handleBulkDelete}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
            Xóa ({selectedIds.size})
          </button>
        )}
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {filteredCandidates.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Không tìm thấy thí sinh phù hợp
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Thử thay đổi từ khóa tìm kiếm, hoặc nhập danh sách thí sinh mới từ file Excel.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenImport}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
              >
                <Upload className="h-4 w-4" />
                Nhập từ Excel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setClassFilter('ALL');
                  setSubjectFilter('ALL');
                }}
                className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Xóa bộ lọc
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      aria-label="Chọn tất cả"
                      className="h-4 w-4 rounded accent-blue-700"
                    />
                  </th>
                  <th className="px-3 py-3">STT</th>
                  <th className="px-3 py-3">SBD</th>
                  <th className="px-3 py-3">Họ và tên</th>
                  <th className="px-3 py-3">Ngày sinh</th>
                  <th className="px-3 py-3">Giới tính</th>
                  <th className="px-3 py-3">Lớp</th>
                  <th className="px-3 py-3">Môn tự chọn</th>
                  <th className="px-3 py-3">Ghi chú</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredCandidates.map((cand, index) => (
                  <tr
                    key={cand.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(cand.id)}
                        onChange={() => toggleOne(cand.id)}
                        aria-label={`Chọn ${cand.fullName}`}
                        className="h-4 w-4 rounded accent-blue-700"
                      />
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {cand.sbd || '—'}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {cand.fullName}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {cand.dob}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                      {cand.gender}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-700 dark:text-slate-300">
                      {cand.className}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                      <span>{cand.elective1}</span>
                      <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
                      <span>{cand.elective2}</span>
                    </td>
                    <td className="max-w-[180px] truncate px-3 py-2.5 text-xs text-amber-700 dark:text-amber-400">
                      {cand.priorityNote || <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEditCandidate(cand)}
                        aria-label={`Sửa ${cand.fullName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCandidates([cand.id])}
                        aria-label={`Xóa ${cand.fullName}`}
                        className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
