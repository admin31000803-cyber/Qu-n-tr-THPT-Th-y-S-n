import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ELECTIVE_SUBJECTS,
  type Candidate,
  type Gender,
} from '../types/exam';

interface CandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: Candidate | null;
  onSave: (candidate: Candidate) => void;
}

export const CandidateModal: React.FC<CandidateModalProps> = ({
  isOpen,
  onClose,
  candidate,
  onSave,
}) => {
  const [sbd, setSbd] = useState('');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('01/01/2008');
  const [gender, setGender] = useState<Gender>('Nam');
  const [className, setClassName] = useState('12A1');
  const [elective1, setElective1] = useState<string>('Vật lí');
  const [elective2, setElective2] = useState<string>('Hóa học');
  const [priorityNote, setPriorityNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (candidate) {
      setSbd(candidate.sbd);
      setFullName(candidate.fullName);
      setDob(candidate.dob);
      setGender(candidate.gender);
      setClassName(candidate.className);
      setElective1(candidate.elective1);
      setElective2(candidate.elective2);
      setPriorityNote(candidate.priorityNote);
    } else {
      setSbd('');
      setFullName('');
      setDob('01/01/2008');
      setGender('Nam');
      setClassName('12A1');
      setElective1('Vật lí');
      setElective2('Tiếng Anh');
      setPriorityNote('');
    }
    setError('');
  }, [candidate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Vui lòng nhập họ và tên thí sinh.');
      return;
    }
    if (elective1 && elective2 && elective1 === elective2) {
      setError('Hai môn tự chọn không được trùng nhau.');
      return;
    }

    onSave({
      id: candidate ? candidate.id : `cand-${Date.now()}`,
      sbd: sbd.trim(),
      fullName: fullName.trim().replace(/\s+/g, ' '),
      dob: dob.trim() || '01/01/2008',
      gender,
      className: className.trim() || '12A1',
      elective1,
      elective2,
      priorityNote: priorityNote.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2
            id="candidate-modal-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {candidate ? 'Cập nhật thông tin thí sinh' : 'Thêm thí sinh mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Số báo danh (SBD)
              </label>
              <input
                type="text"
                value={sbd}
                onChange={(e) => setSbd(e.target.value)}
                placeholder="VD: 0300121"
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Lớp / Đơn vị
              </label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="VD: 12A1"
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Họ và tên thí sinh <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ngày sinh
              </label>
              <input
                type="text"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                placeholder="dd/mm/yyyy"
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Giới tính
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Môn tự chọn 1
              </label>
              <select
                value={elective1}
                onChange={(e) => setElective1(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {ELECTIVE_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Môn tự chọn 2
              </label>
              <select
                value={elective2}
                onChange={(e) => setElective2(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {ELECTIVE_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Ghi chú ưu tiên / Phòng đặc biệt
            </label>
            <input
              type="text"
              value={priorityNote}
              onChange={(e) => setPriorityNote(e.target.value)}
              placeholder="Để trống nếu thí sinh thi phòng tiêu chuẩn"
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-10 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white hover:bg-blue-800"
            >
              Lưu thông tin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
