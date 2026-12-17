import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import type { Candidate, ImportPreviewData } from '../types/exam';
import { downloadExcelTemplate, parseExcelFile } from '../utils/excelService';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onConfirmImport: (
    candidates: Candidate[],
    mode: 'replace' | 'append',
    autoGenerateSbd: boolean
  ) => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  existingCount,
  onConfirmImport,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportPreviewData | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [autoSbd, setAutoSbd] = useState(false);

  if (!isOpen) return null;

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const result = await parseExcelFile(file);
      setPreview(result);
      const missingSbdCount = result.validRows.filter((r) => !r.candidate.sbd).length;
      if (missingSbdCount > 0) {
        setAutoSbd(true);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể đọc file Excel. Vui lòng kiểm tra định dạng .xlsx, .xls hoặc .csv.'
      );
      setPreview(null);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const validCandidates = preview
    ? preview.validRows.filter((r) => r.errors.length === 0).map((r) => r.candidate)
    : [];
  const errorCount = preview
    ? preview.validRows.filter((r) => r.errors.length > 0).length
    : 0;
  const warningCount = preview
    ? preview.validRows.filter((r) => r.warnings.length > 0 && r.errors.length === 0).length
    : 0;

  const handleConfirm = () => {
    if (validCandidates.length === 0) return;
    onConfirmImport(validCandidates, importMode, autoSbd);
    setPreview(null);
    setErrorMsg(null);
    onClose();
  };

  const handleReset = () => {
    setPreview(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excel-import-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2
              id="excel-import-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Nhập danh sách thí sinh từ Excel
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Hỗ trợ định dạng .xlsx, .xls, .csv với nhận diện cột tự động
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={downloadExcelTemplate}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              Tải file mẫu (.xlsx)
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!preview ? (
            <div className="space-y-6">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-slate-600'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFile(f);
                  }}
                />
                <FileSpreadsheet className="h-10 w-10 text-blue-600 dark:text-blue-400" />
                <p className="mt-4 text-base font-medium text-slate-900 dark:text-slate-100">
                  {isParsing
                    ? 'Đang phân tích bảng tính...'
                    : 'Kéo thả file Excel vào đây hoặc bấm để chọn tệp'}
                </p>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Chấp nhận các cột: SBD · Họ và tên · Ngày sinh · Giới tính · Lớp · Môn tự chọn 1 & 2 · Ghi chú
                </p>
                <button
                  type="button"
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                >
                  <Upload className="h-4 w-4" />
                  Chọn file từ máy tính
                </button>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Quy tắc nhận diện cột tự động
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Hệ thống tự động khớp tiêu đề tiếng Việt có dấu hoặc không dấu (ví dụ: <span className="font-mono text-xs text-slate-800 dark:text-slate-200">Họ và tên</span> hoặc <span className="font-mono text-xs text-slate-800 dark:text-slate-200">Họ đệm + Tên</span>). Ngày sinh định dạng số Excel sẽ được chuẩn hóa tự động sang <span className="font-mono text-xs">dd/mm/yyyy</span>.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <span>{preview.fileName}</span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      Sheet: {preview.sheetName}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {validCandidates.length} hợp lệ
                    </span>
                    {warningCount > 0 && (
                      <span className="text-amber-700 dark:text-amber-400">
                        · {warningCount} cảnh báo nhẹ
                      </span>
                    )}
                    {errorCount > 0 && (
                      <span className="text-red-700 dark:text-red-400">
                        · {errorCount} dòng lỗi bị bỏ qua
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-9 rounded-lg border border-slate-200 px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Chọn file khác
                </button>
              </div>

              {/* Detected Columns */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Các cột đã ánh xạ từ file Excel:
                </p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-4">
                  {Object.entries(preview.detectedColumns).map(([field, colName]) => (
                    <div key={field} className="truncate text-slate-700 dark:text-slate-300">
                      <span className="text-slate-500 dark:text-slate-400">{field}: </span>
                      <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                        {colName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Import Options */}
              <div className="grid grid-cols-1 gap-4 border-y border-slate-200 py-4 sm:grid-cols-2 dark:border-slate-800">
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phương thức nhập dữ liệu
                  </span>
                  <div className="flex items-center gap-4 text-sm">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-800 dark:text-slate-200">
                      <input
                        type="radio"
                        name="importMode"
                        checked={importMode === 'replace'}
                        onChange={() => setImportMode('replace')}
                        className="h-4 w-4 accent-blue-700"
                      />
                      Thay thế danh sách ({existingCount} cũ)
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-slate-800 dark:text-slate-200">
                      <input
                        type="radio"
                        name="importMode"
                        checked={importMode === 'append'}
                        onChange={() => setImportMode('append')}
                        className="h-4 w-4 accent-blue-700"
                      />
                      Thêm nối tiếp
                    </label>
                  </div>
                </div>

                <div className="flex items-center">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-800 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={autoSbd}
                      onChange={(e) => setAutoSbd(e.target.checked)}
                      className="h-4 w-4 rounded accent-blue-700"
                    />
                    Tự động đánh lại SBD theo thứ tự Tên (A-Z) sau khi nhập
                  </label>
                </div>
              </div>

              {/* Preview Table */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                      <th className="px-3 py-2.5">Dòng</th>
                      <th className="px-3 py-2.5">SBD</th>
                      <th className="px-3 py-2.5">Họ và tên</th>
                      <th className="px-3 py-2.5">Ngày sinh</th>
                      <th className="px-3 py-2.5">Lớp</th>
                      <th className="px-3 py-2.5">Môn tự chọn</th>
                      <th className="px-3 py-2.5">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {preview.validRows.slice(0, 50).map((row) => (
                      <tr
                        key={row.rowIndex}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-3 py-2 font-mono text-xs tabular-nums text-slate-500">
                          {row.rowIndex}
                        </td>
                        <td className="px-3 py-2 font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100">
                          {row.candidate.sbd || '—'}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                          {row.candidate.fullName || '—'}
                        </td>
                        <td className="px-3 py-2 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          {row.candidate.dob}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {row.candidate.className}
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {[row.candidate.elective1, row.candidate.elective2]
                            .filter(Boolean)
                            .join(' · ')}
                        </td>
                        <td className="px-3 py-2 text-xs">
                          {row.errors.length > 0 ? (
                            <span className="font-medium text-red-700 dark:text-red-400">
                              Lỗi: {row.errors.join(', ')}
                            </span>
                          ) : row.warnings.length > 0 ? (
                            <span className="text-amber-700 dark:text-amber-400">
                              {row.warnings.join(', ')}
                            </span>
                          ) : (
                            <span className="text-emerald-700 dark:text-emerald-400">
                              Hợp lệ
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.validRows.length > 50 && (
                  <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                    Đang hiển thị 50 dòng đầu tiên trên tổng số {preview.validRows.length} dòng đọc được.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={!preview || validCandidates.length === 0}
            onClick={handleConfirm}
            className="h-10 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            {preview
              ? `Xác nhận nhập ${validCandidates.length} thí sinh`
              : 'Xác nhận nhập'}
          </button>
        </div>
      </div>
    </div>
  );
};
