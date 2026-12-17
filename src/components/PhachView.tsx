import React, { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import {
  ALL_EXAM_SUBJECTS,
  type Candidate,
  type ExamConfig,
  type PhachConfig,
} from '../types/exam';
import { assignPhachForSubject } from '../utils/examScheduler';
import { exportPhachToExcel } from '../utils/excelService';

interface PhachViewProps {
  candidates: Candidate[];
  config: ExamConfig;
  phachConfig: PhachConfig;
  onChangePhachConfig: (next: PhachConfig) => void;
  onNotify: (msg: string) => void;
}

export const PhachView: React.FC<PhachViewProps> = ({
  candidates,
  config,
  phachConfig,
  onChangePhachConfig,
  onNotify,
}) => {
  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [separateRoomSheets, setSeparateRoomSheets] = useState(true);

  const phachResult = useMemo(
    () => assignPhachForSubject(candidates, config, phachConfig),
    [candidates, config, phachConfig]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return phachResult.entries.filter((e) => {
      if (selectedRoomFilter !== 'ALL' && e.roomCode !== selectedRoomFilter) {
        return false;
      }
      if (!q) return true;
      return (
        e.phachCode.toLowerCase().includes(q) ||
        e.sbd.toLowerCase().includes(q) ||
        e.fullName.toLowerCase().includes(q) ||
        e.className.toLowerCase().includes(q)
      );
    });
  }, [phachResult.entries, selectedRoomFilter, searchQuery]);

  const updateField = <K extends keyof PhachConfig>(
    key: K,
    value: PhachConfig[K]
  ) => {
    onChangePhachConfig({ ...phachConfig, [key]: value });
  };

  const handleExport = () => {
    if (phachResult.entries.length === 0) return;
    exportPhachToExcel(phachResult, config, separateRoomSheets);
    onNotify(
      `Đã xuất file Excel đánh phách môn ${phachResult.subject} (${phachResult.fromPhach} → ${phachResult.toPhach}).`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Đánh phách liên tục theo môn & phòng
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Đánh số phách nối tiếp liên tục theo danh sách từng phòng thi (không trộn phách)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Printer className="h-4 w-4" />
            In bảng phách
          </button>
          <button
            type="button"
            disabled={phachResult.entries.length === 0}
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Xuất Excel đánh phách
          </button>
        </div>
      </div>

      {/* Config Bar */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label
              htmlFor="phach-subject"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Môn thi đánh phách
            </label>
            <select
              id="phach-subject"
              value={phachConfig.subject}
              onChange={(e) => {
                updateField('subject', e.target.value);
                setSelectedRoomFilter('ALL');
              }}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {ALL_EXAM_SUBJECTS.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="phach-prefix"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Tiền tố phách (tùy chọn)
            </label>
            <input
              id="phach-prefix"
              type="text"
              value={phachConfig.prefix}
              onChange={(e) => updateField('prefix', e.target.value)}
              placeholder="VD: NV- hoặc để trống"
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="phach-start"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Số phách bắt đầu
            </label>
            <input
              id="phach-start"
              type="number"
              min={1}
              max={999999}
              value={phachConfig.startNumber}
              onChange={(e) =>
                updateField(
                  'startNumber',
                  Math.max(1, Number(e.target.value) || 1)
                )
              }
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="phach-digits"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Độ dài chữ số
            </label>
            <select
              id="phach-digits"
              value={phachConfig.digits}
              onChange={(e) => updateField('digits', Number(e.target.value))}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value={3}>3 chữ số (001)</option>
              <option value={4}>4 chữ số (0001)</option>
              <option value={5}>5 chữ số (00001)</option>
              <option value={6}>6 chữ số (000001)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
            <span>
              Môn: <strong className="text-slate-900 dark:text-slate-100">{phachResult.subject}</strong>
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {phachResult.roomSummaries.length} phòng · {phachResult.entries.length} bài thi
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span>
              Dải số phách:{' '}
              <strong className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
                {phachResult.fromPhach} → {phachResult.toPhach}
              </strong>
            </span>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={separateRoomSheets}
              onChange={(e) => setSeparateRoomSheets(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-700"
            />
            Khi xuất Excel: Tách thêm sheet riêng cho từng phòng
          </label>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block border-b border-slate-300 pb-3">
        <p className="text-xs font-semibold uppercase text-slate-600">
          {config.examName} — {config.examSite}
        </p>
        <h2 className="mt-1 text-lg font-bold text-slate-900">
          BẢNG ĐÁNH PHÁCH LIÊN TỤC THEO PHÒNG — MÔN: {phachResult.subject.toUpperCase()}
        </h2>
        <p className="mt-0.5 font-mono text-xs text-slate-600">
          Dải phách: {phachResult.fromPhach} → {phachResult.toPhach} · Tổng {phachResult.entries.length} bài thi ({phachResult.roomSummaries.length} phòng)
        </p>
      </div>

      {phachResult.entries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Không có thí sinh nào đăng ký môn {phachConfig.subject}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Vui lòng chọn môn thi khác hoặc kiểm tra lại danh sách thí sinh.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Room Summary Table */}
          <div className="xl:col-span-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Khoảng phách theo phòng
                </h2>
                {selectedRoomFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedRoomFilter('ALL')}
                    className="no-print text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Xem tất cả
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                      <th className="px-3.5 py-2.5">Phòng</th>
                      <th className="px-2.5 py-2.5 text-right">Sĩ số</th>
                      <th className="px-2.5 py-2.5">Khoảng SBD</th>
                      <th className="px-3.5 py-2.5 text-right">Dải số phách</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {phachResult.roomSummaries.map((room) => {
                      const active = selectedRoomFilter === room.roomCode;
                      return (
                        <tr
                          key={room.roomCode}
                          onClick={() =>
                            setSelectedRoomFilter((cur) =>
                              cur === room.roomCode ? 'ALL' : room.roomCode
                            )
                          }
                          className={`cursor-pointer transition-colors ${
                            active
                              ? 'bg-blue-50/80 dark:bg-blue-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                            {room.roomCode}
                          </td>
                          <td className="px-2.5 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {room.candidateCount}
                          </td>
                          <td className="px-2.5 py-2.5 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {room.fromSbd}–{room.toSbd}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                            {room.fromPhach} → {room.toPhach}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: Detailed Continuous Phách List */}
          <div className="xl:col-span-8 space-y-4">
            <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo Số phách, SBD, Họ tên hoặc Lớp..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-4 pl-9 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <select
                value={selectedRoomFilter}
                onChange={(e) => setSelectedRoomFilter(e.target.value)}
                aria-label="Lọc theo phòng thi"
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="ALL">Tất cả phòng ({phachResult.roomSummaries.length})</option>
                {phachResult.roomSummaries.map((r) => (
                  <option key={r.roomCode} value={r.roomCode}>
                    {r.roomName} ({r.fromPhach} → {r.toPhach})
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                      <th className="px-3 py-3">STT</th>
                      <th className="px-3 py-3">Phòng</th>
                      <th className="px-3 py-3">Ghế</th>
                      <th className="px-3 py-3">SBD</th>
                      <th className="px-3 py-3">Họ và tên</th>
                      <th className="px-3 py-3">Lớp</th>
                      <th className="px-4 py-3 text-right">Số phách</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredEntries.map((entry) => (
                      <tr
                        key={`${entry.roomCode}-${entry.sbd}-${entry.stt}`}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                          {entry.stt}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                          {entry.roomCode}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {String(entry.seatNumber).padStart(2, '0')}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                          {entry.sbd}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                          {entry.fullName}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                          {entry.className}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                          {entry.phachCode}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
