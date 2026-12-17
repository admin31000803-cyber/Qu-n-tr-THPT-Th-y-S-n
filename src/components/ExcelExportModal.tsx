import React, { useState } from 'react';
import { Download, FileSpreadsheet, X } from 'lucide-react';
import type {
  ArrangementResult,
  Candidate,
  ExamConfig,
  ExcelSheetLayout,
} from '../types/exam';
import {
  exportArrangementToExcel,
  exportCandidatesToExcel,
} from '../utils/excelService';

interface ExcelExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  arrangement: ArrangementResult;
  candidates: Candidate[];
  config: ExamConfig;
}

export const ExcelExportModal: React.FC<ExcelExportModalProps> = ({
  isOpen,
  onClose,
  arrangement,
  candidates,
  config,
}) => {
  const [layout, setLayout] = useState<ExcelSheetLayout>('separate_rooms');
  const [includeSummarySheet, setIncludeSummarySheet] = useState(true);
  const [includeLookupSheet, setIncludeLookupSheet] = useState(true);
  const [fileName, setFileName] = useState(
    `Ket_Qua_Phong_Thi_THPT_${config.examYear}`
  );

  if (!isOpen) return null;

  const handleExportArrangement = () => {
    exportArrangementToExcel(arrangement, config, {
      layout,
      includeSummarySheet,
      includeLookupSheet,
      fileName: fileName.trim() || 'Ket_Qua_Phong_Thi_THPT',
    });
    onClose();
  };

  const handleExportRawList = () => {
    exportCandidatesToExcel(candidates, config.examName);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excel-export-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="excel-export-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Xuất dữ liệu ra file Excel (.xlsx)
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {arrangement.rooms.length} phòng thi · {arrangement.totalCandidates} thí sinh đã xếp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <label
              htmlFor="export-filename"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Tên tệp Excel xuất ra
            </label>
            <div className="mt-1.5 flex items-center rounded-lg border border-slate-300 bg-white px-3 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600 dark:border-slate-700 dark:bg-slate-800">
              <input
                id="export-filename"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="h-10 w-full bg-transparent text-sm text-slate-900 outline-none dark:text-slate-100"
              />
              <span className="font-mono text-xs text-slate-400">.xlsx</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Cấu trúc bảng tính danh sách phòng
            </span>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
              <input
                type="radio"
                name="excelLayout"
                checked={layout === 'separate_rooms'}
                onChange={() => setLayout('separate_rooms')}
                className="mt-0.5 h-4 w-4 accent-blue-700"
              />
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Tách mỗi phòng thành 1 trang tính (Sheet) riêng
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Phù hợp để in trực tiếp danh sách dán cửa từng phòng thi và cột ký tên.
                </div>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3.5 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
              <input
                type="radio"
                name="excelLayout"
                checked={layout === 'combined_rooms'}
                onChange={() => setLayout('combined_rooms')}
                className="mt-0.5 h-4 w-4 accent-blue-700"
              />
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Gộp tất cả phòng trên 1 trang tính liên tục
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Phù hợp khi số lượng phòng lớn cần rà soát nhanh trên một sheet duy nhất.
                </div>
              </div>
            </label>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Các trang tính bổ sung đi kèm
            </span>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includeSummarySheet}
                onChange={(e) => setIncludeSummarySheet(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-700"
              />
              Sheet Tổng hợp phòng thi (Sĩ số, khoảng SBD, nhóm môn)
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includeLookupSheet}
                onChange={(e) => setIncludeLookupSheet(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-700"
              />
              Sheet Tra cứu thí sinh theo SBD (Phòng, Số ghế, Vị trí dãy/bàn)
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={handleExportRawList}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Chỉ xuất DS thí sinh gốc
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Đóng
            </button>
            <button
              type="button"
              disabled={arrangement.rooms.length === 0}
              onClick={handleExportArrangement}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Xuất file Kết quả
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
