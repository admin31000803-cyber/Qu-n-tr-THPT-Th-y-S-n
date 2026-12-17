import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  ELECTIVE_SUBJECTS,
  type ArrangementResult,
  type ExamConfig,
  type SessionTarget,
  type SortStrategy,
} from '../types/exam';

interface ArrangeConfigViewProps {
  config: ExamConfig;
  onChangeConfig: (next: ExamConfig) => void;
  onResetConfig: () => void;
  arrangement: ArrangementResult;
  onGoToRooms: () => void;
}

export const ArrangeConfigView: React.FC<ArrangeConfigViewProps> = ({
  config,
  onChangeConfig,
  onResetConfig,
  arrangement,
  onGoToRooms,
}) => {
  const update = <K extends keyof ExamConfig>(key: K, value: ExamConfig[K]) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const sessionOptions: Array<{
    value: SessionTarget;
    title: string;
    desc: string;
  }> = [
    {
      value: 'all_mandatory',
      title: 'Buổi thi Chung (Ngữ văn / Toán)',
      desc: 'Xếp toàn bộ thí sinh dự thi vào các phòng liên tiếp.',
    },
    {
      value: 'elective_1',
      title: 'Bài thi Tự chọn — Ca 1',
      desc: 'Gom phòng theo Môn tự chọn 1 để đồng nhất mã đề trong phòng.',
    },
    {
      value: 'elective_2',
      title: 'Bài thi Tự chọn — Ca 2',
      desc: 'Gom phòng theo Môn tự chọn 2 của từng thí sinh.',
    },
    {
      value: 'single_subject',
      title: 'Lọc theo 1 môn thi riêng lẻ',
      desc: 'Chỉ xếp phòng cho thí sinh đăng ký một môn cụ thể.',
    },
  ];

  const strategyOptions: Array<{
    value: SortStrategy;
    title: string;
    desc: string;
  }> = [
    {
      value: 'alphabetical_vi',
      title: 'Chuẩn bảng chữ cái Tên (A-Z)',
      desc: 'Tách tên tiếng Việt đúng chuẩn (Tên trước, Họ đệm sau).',
    },
    {
      value: 'by_subject_then_name',
      title: 'Nhóm theo Môn thi rồi xếp A-Z',
      desc: 'Phù hợp ca thi tự chọn nhiều môn tại cùng một điểm thi.',
    },
    {
      value: 'interleave_class',
      title: 'Xáo trộn xen kẽ khác lớp',
      desc: 'Giảm thí sinh cùng lớp ngồi cạnh nhau trong cùng phòng thi.',
    },
    {
      value: 'keep_sbd',
      title: 'Theo thứ tự Số báo danh hiện tại',
      desc: 'Giữ nguyên thứ tự SBD đã nhập từ file Excel.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Cấu hình quy tắc & Sắp xếp phòng thi
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Mọi thay đổi được tính toán trực tiếp trên {arrangement.totalCandidates} thí sinh thành {arrangement.rooms.length} phòng thi
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onResetConfig}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            Mặc định
          </button>
          <button
            type="button"
            onClick={onGoToRooms}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
          >
            Xem kết quả phòng thi
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Exam & Room Settings */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Thông tin điểm thi & Định mức phòng
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tên kỳ thi
                </label>
                <input
                  type="text"
                  value={config.examName}
                  onChange={(e) => update('examName', e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tên điểm thi / Trường
                  </label>
                  <input
                    type="text"
                    value={config.examSite}
                    onChange={(e) => update('examSite', e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Năm thi
                  </label>
                  <input
                    type="text"
                    value={config.examYear}
                    onChange={(e) => update('examYear', e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tiền tố phòng
                  </label>
                  <input
                    type="text"
                    value={config.roomPrefix}
                    onChange={(e) => update('roomPrefix', e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Số phòng bắt đầu
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={config.roomStartNumber}
                    onChange={(e) =>
                      update('roomStartNumber', Math.max(1, Number(e.target.value) || 1))
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tiền tố SBD
                  </label>
                  <input
                    type="text"
                    value={config.sbdPrefix}
                    onChange={(e) => update('sbdPrefix', e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Số thí sinh tối đa / phòng
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={60}
                    value={config.maxPerRoom}
                    onChange={(e) =>
                      update(
                        'maxPerRoom',
                        Math.max(4, Math.min(60, Number(e.target.value) || 24))
                      )
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Số dãy bàn (Sơ đồ chỗ ngồi)
                  </label>
                  <select
                    value={config.seatingColumns}
                    onChange={(e) => update('seatingColumns', Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value={3}>3 dãy bàn</option>
                    <option value={4}>4 dãy bàn (Chuẩn 24 chỗ)</option>
                    <option value={5}>5 dãy bàn</option>
                    <option value={6}>6 dãy bàn</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={config.balanceLastRooms}
                    onChange={(e) => update('balanceLastRooms', e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-blue-700"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      Chia đều sĩ số giữa các phòng trong nhóm
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Tránh tình trạng phòng cuối chỉ còn 1–2 thí sinh lẻ.
                    </div>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={config.prioritizeSpecialRoom}
                    onChange={(e) => update('prioritizeSpecialRoom', e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-blue-700"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      Tách thí sinh có ghi chú ưu tiên vào phòng đầu (Tầng 1)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Các thí sinh có nội dung ở cột Ghi chú ưu tiên sẽ được gom vào phòng đầu tiên.
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Session & Sort Strategy */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Chọn buổi thi / Môn thi
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              {sessionOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    config.sessionTarget === opt.value
                      ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="sessionTarget"
                    checked={config.sessionTarget === opt.value}
                    onChange={() => update('sessionTarget', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-blue-700"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {opt.desc}
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {config.sessionTarget === 'single_subject' && (
              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Môn thi cần lọc
                </label>
                <select
                  value={config.selectedSubjectFilter}
                  onChange={(e) => update('selectedSubjectFilter', e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {ELECTIVE_SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Thuật toán sắp xếp thứ tự chỗ ngồi
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              {strategyOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    config.sortStrategy === opt.value
                      ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="sortStrategy"
                    checked={config.sortStrategy === opt.value}
                    onChange={() => update('sortStrategy', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-blue-700"
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {opt.desc}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
