import React, { useMemo } from 'react';
import {
  ArrowRight,
  Download,
  FileSpreadsheet,
  LayoutGrid,
  Upload,
  Users,
} from 'lucide-react';
import {
  ELECTIVE_SUBJECTS,
  type ArrangementResult,
  type Candidate,
  type ExamConfig,
} from '../types/exam';
import { downloadExcelTemplate } from '../utils/excelService';

interface OverviewViewProps {
  candidates: Candidate[];
  arrangement: ArrangementResult;
  config: ExamConfig;
  onNavigate: (tab: 'overview' | 'candidates' | 'arrange' | 'rooms') => void;
  onOpenImport: () => void;
  onOpenExport: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  candidates,
  arrangement,
  config,
  onNavigate,
  onOpenImport,
  onOpenExport,
}) => {
  const priorityCount = useMemo(
    () => candidates.filter((c) => c.priorityNote.trim().length > 0).length,
    [candidates]
  );

  const subjectStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of ELECTIVE_SUBJECTS) counts.set(s, 0);
    for (const c of candidates) {
      if (c.elective1) counts.set(c.elective1, (counts.get(c.elective1) ?? 0) + 1);
      if (c.elective2) counts.set(c.elective2, (counts.get(c.elective2) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        percent: candidates.length > 0 ? Math.round((count / candidates.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [candidates]);

  const classStats = useMemo(() => {
    const map = new Map<string, { total: number; male: number; female: number }>();
    for (const c of candidates) {
      const cls = c.className || 'Chưa phân lớp';
      const cur = map.get(cls) ?? { total: 0, male: 0, female: 0 };
      cur.total += 1;
      if (c.gender === 'Nam') cur.male += 1;
      else cur.female += 1;
      map.set(cls, cur);
    }
    return Array.from(map.entries())
      .map(([className, data]) => ({ className, ...data }))
      .sort((a, b) => a.className.localeCompare(b.className, 'vi'));
  }, [candidates]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {config.examSite} · Năm học {config.examYear}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            {config.examName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Buổi đang cấu hình: <span className="font-medium text-slate-900 dark:text-slate-200">{arrangement.sessionLabel}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={downloadExcelTemplate}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Tải mẫu Excel
          </button>
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-4 w-4" />
            Nhập Excel
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Xuất kết quả Excel
          </button>
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tổng số thí sinh
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
            {candidates.length}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {classStats.length} lớp / đơn vị tham gia
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Phòng thi dự kiến
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-blue-700 dark:text-blue-400">
            {arrangement.rooms.length}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {arrangement.totalCandidates} thí sinh đã phân bổ
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Định mức chỗ ngồi
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
            {config.maxPerRoom}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Thí sinh tối đa / phòng · {config.seatingColumns} dãy bàn
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Thí sinh ưu tiên
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-amber-700 dark:text-amber-400">
            {priorityCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {config.prioritizeSpecialRoom
              ? 'Tự động gom về phòng tầng 1'
              : 'Xếp chung theo thứ tự thông thường'}
          </p>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Subject Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Phân bố đăng ký môn tự chọn
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Mỗi thí sinh đăng ký 2 môn tự chọn bên cạnh Ngữ văn & Toán
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('arrange')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap dark:text-blue-400"
            >
              Cấu hình ca thi
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {subjectStats.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {item.name}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {item.count} lượt ({item.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-700 transition-all duration-300 dark:bg-blue-500"
                    style={{ width: `${Math.min(100, item.percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Class Breakdown + Quick Navigation */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Thống kê theo lớp
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('candidates')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap dark:text-blue-400"
              >
                Xem danh sách
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2">Lớp</th>
                    <th className="py-2 text-right">Nam</th>
                    <th className="py-2 text-right">Nữ</th>
                    <th className="py-2 text-right">Tổng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {classStats.map((cls) => (
                    <tr key={cls.className}>
                      <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {cls.className}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {cls.male}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {cls.female}
                      </td>
                      <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {cls.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Thao tác nhanh
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Chuyển nhanh đến bước quản lý thí sinh hoặc xem sơ đồ phòng thi đã xếp.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate('candidates')}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Users className="h-4 w-4" />
                Quản lý thí sinh
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rooms')}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
              >
                <LayoutGrid className="h-4 w-4" />
                Xem sơ đồ phòng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
