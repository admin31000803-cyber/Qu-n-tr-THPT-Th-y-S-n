import { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Hash,
  LayoutGrid,
  Menu,
  Moon,
  SlidersHorizontal,
  Sun,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { ArrangeConfigView } from './components/ArrangeConfigView';
import { CandidateModal } from './components/CandidateModal';
import { CandidatesView } from './components/CandidatesView';
import { ExcelExportModal } from './components/ExcelExportModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { OverviewView } from './components/OverviewView';
import { PhachView } from './components/PhachView';
import { RoomsResultView } from './components/RoomsResultView';
import {
  createSampleCandidates,
  DEFAULT_EXAM_CONFIG,
} from './data/sampleCandidates';
import type {
  ArrangementResult,
  Candidate,
  ExamConfig,
  PhachConfig,
} from './types/exam';
import { arrangeExamRooms, generateSBDs } from './utils/examScheduler';
import { exportCandidatesToExcel } from './utils/excelService';

type NavTab = 'overview' | 'candidates' | 'arrange' | 'rooms' | 'phach';

const STORAGE_CANDIDATES_KEY = 'thpt_exam_candidates_v1';
const STORAGE_CONFIG_KEY = 'thpt_exam_config_v2';
const STORAGE_THEME_KEY = 'thpt_exam_theme_v1';
const STORAGE_PHACH_KEY = 'thpt_exam_phach_v1';

const DEFAULT_PHACH_CONFIG: PhachConfig = {
  subject: 'Ngữ văn',
  prefix: '',
  startNumber: 1,
  digits: 4,
};

function loadInitialCandidates(): Candidate[] {
  try {
    const raw = localStorage.getItem(STORAGE_CANDIDATES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return createSampleCandidates(120);
}

function loadInitialConfig(): ExamConfig {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_EXAM_CONFIG, ...parsed };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_EXAM_CONFIG;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [candidates, setCandidates] = useState<Candidate[]>(loadInitialCandidates);
  const [config, setConfig] = useState<ExamConfig>(loadInitialConfig);
  const [phachConfig, setPhachConfig] = useState<PhachConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PHACH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_PHACH_CONFIG, ...parsed };
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_PHACH_CONFIG;
  });
  const [arrangement, setArrangement] = useState<ArrangementResult>(() =>
    arrangeExamRooms(loadInitialCandidates(), loadInitialConfig())
  );

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CANDIDATES_KEY, JSON.stringify(candidates));
    } catch {
      // ignore
    }
    setArrangement(arrangeExamRooms(candidates, config));
  }, [candidates, config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PHACH_KEY, JSON.stringify(phachConfig));
    } catch {
      // ignore
    }
  }, [phachConfig]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3600);
  };

  const handleConfirmImport = (
    imported: Candidate[],
    mode: 'replace' | 'append',
    autoSbd: boolean
  ) => {
    let nextList =
      mode === 'replace' ? imported : [...candidates, ...imported];
    if (autoSbd) {
      nextList = generateSBDs(
        nextList,
        config.sbdPrefix,
        config.sbdStartNumber,
        config.sbdDigits,
        true
      );
    }
    setCandidates(nextList);
    showToast(`Đã nhập thành công ${imported.length} thí sinh từ file Excel.`);
    setActiveTab('candidates');
  };

  const handleSaveCandidate = (saved: Candidate) => {
    setCandidates((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? saved : c));
      }
      return [saved, ...prev];
    });
    showToast(
      editingCandidate
        ? `Đã cập nhật thí sinh ${saved.fullName}.`
        : `Đã thêm thí sinh ${saved.fullName}.`
    );
  };

  const handleDeleteCandidates = (ids: string[]) => {
    const idSet = new Set(ids);
    setCandidates((prev) => prev.filter((c) => !idSet.has(c.id)));
    showToast(`Đã xóa ${ids.length} thí sinh khỏi danh sách.`);
  };

  const handleAutoGenerateSbd = () => {
    setCandidates((prev) =>
      generateSBDs(
        prev,
        config.sbdPrefix,
        config.sbdStartNumber,
        config.sbdDigits,
        true
      )
    );
    showToast('Đã sắp xếp tên A-Z và đánh lại toàn bộ Số báo danh.');
  };

  const handleResetSampleData = () => {
    const sample = createSampleCandidates(120);
    setCandidates(sample);
    showToast('Đã khôi phục danh sách 120 thí sinh mẫu.');
  };

  const handleSwapSeats = (roomId: string, seatA: number, seatB: number) => {
    setArrangement((prev) => ({
      ...prev,
      rooms: prev.rooms.map((room) => {
        if (room.id !== roomId) return room;
        const idxA = room.seats.findIndex((s) => s.seatNumber === seatA);
        const idxB = room.seats.findIndex((s) => s.seatNumber === seatB);
        if (idxA === -1 || idxB === -1) return room;

        const nextSeats = [...room.seats];
        const candA = nextSeats[idxA].candidate;
        const subA = nextSeats[idxA].subjectLabel;
        nextSeats[idxA] = {
          ...nextSeats[idxA],
          candidate: nextSeats[idxB].candidate,
          subjectLabel: nextSeats[idxB].subjectLabel,
        };
        nextSeats[idxB] = {
          ...nextSeats[idxB],
          candidate: candA,
          subjectLabel: subA,
        };

        return { ...room, seats: nextSeats };
      }),
    }));
    showToast(`Đã hoán đổi vị trí ghế ${seatA} và ghế ${seatB}.`);
  };

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: typeof BarChart3;
  }> = [
    { id: 'overview', label: 'Tổng quan & Thống kê', icon: BarChart3 },
    { id: 'candidates', label: 'Danh sách thí sinh', icon: Users },
    { id: 'arrange', label: 'Cấu hình xếp phòng', icon: SlidersHorizontal },
    { id: 'rooms', label: 'Sơ đồ & Kết quả phòng', icon: LayoutGrid },
    { id: 'phach', label: 'Đánh phách theo môn', icon: Hash },
  ];

  const currentTabTitle =
    navItems.find((item) => item.id === activeTab)?.label ?? '';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
            Xếp Phòng Thi THPT
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Đóng menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex h-10 w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="font-semibold text-slate-800 dark:text-slate-200">
            Tóm tắt dữ liệu
          </div>
          <div className="mt-2 space-y-1.5 tabular-nums">
            <div className="flex justify-between">
              <span>Thí sinh</span>
              <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                {candidates.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Số phòng xếp</span>
              <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                {arrangement.rooms.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Định mức / phòng</span>
              <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                {config.maxPerRoom}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
                Kỳ thi THPT {config.examYear}
              </span>
              <span
                className="hidden text-slate-400 sm:inline"
                aria-hidden="true"
              >
                /
              </span>
              <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                {currentTabTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" />
              Nhập Excel
            </button>
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-700 px-3.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Xuất Excel
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && (
            <OverviewView
              candidates={candidates}
              arrangement={arrangement}
              config={config}
              onNavigate={setActiveTab}
              onOpenImport={() => setImportModalOpen(true)}
              onOpenExport={() => setExportModalOpen(true)}
            />
          )}

          {activeTab === 'candidates' && (
            <CandidatesView
              candidates={candidates}
              onAddCandidate={() => {
                setEditingCandidate(null);
                setCandidateModalOpen(true);
              }}
              onEditCandidate={(cand) => {
                setEditingCandidate(cand);
                setCandidateModalOpen(true);
              }}
              onDeleteCandidates={handleDeleteCandidates}
              onAutoGenerateSbd={handleAutoGenerateSbd}
              onResetSampleData={handleResetSampleData}
              onOpenImport={() => setImportModalOpen(true)}
              onExportRawExcel={() => {
                exportCandidatesToExcel(candidates, config.examName);
                showToast('Đã xuất danh sách thí sinh ra file Excel.');
              }}
            />
          )}

          {activeTab === 'arrange' && (
            <ArrangeConfigView
              config={config}
              onChangeConfig={setConfig}
              onResetConfig={() => {
                setConfig(DEFAULT_EXAM_CONFIG);
                showToast('Đã khôi phục cấu hình xếp phòng mặc định.');
              }}
              arrangement={arrangement}
              onGoToRooms={() => setActiveTab('rooms')}
            />
          )}

          {activeTab === 'rooms' && (
            <RoomsResultView
              arrangement={arrangement}
              config={config}
              onSwapSeats={handleSwapSeats}
              onOpenExport={() => setExportModalOpen(true)}
            />
          )}

          {activeTab === 'phach' && (
            <PhachView
              candidates={candidates}
              config={config}
              phachConfig={phachConfig}
              onChangePhachConfig={setPhachConfig}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ExcelImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        existingCount={candidates.length}
        onConfirmImport={handleConfirmImport}
      />

      <ExcelExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        arrangement={arrangement}
        candidates={candidates}
        config={config}
      />

      <CandidateModal
        isOpen={candidateModalOpen}
        onClose={() => setCandidateModalOpen(false)}
        candidate={editingCandidate}
        onSave={handleSaveCandidate}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Đóng thông báo"
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
