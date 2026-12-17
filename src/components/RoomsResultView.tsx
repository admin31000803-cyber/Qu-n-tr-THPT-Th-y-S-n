import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  LayoutGrid,
  Printer,
  Search,
  TableProperties,
} from 'lucide-react';
import type { ArrangementResult, ExamConfig, ExamRoom } from '../types/exam';

interface RoomsResultViewProps {
  arrangement: ArrangementResult;
  config: ExamConfig;
  onSwapSeats: (roomId: string, seatA: number, seatB: number) => void;
  onOpenExport: () => void;
}

export const RoomsResultView: React.FC<RoomsResultViewProps> = ({
  arrangement,
  config,
  onSwapSeats,
  onOpenExport,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    arrangement.rooms[0]?.id ?? ''
  );
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [swapSourceSeat, setSwapSourceSeat] = useState<number | null>(null);

  useEffect(() => {
    if (
      arrangement.rooms.length > 0 &&
      !arrangement.rooms.some((r) => r.id === selectedRoomId)
    ) {
      setSelectedRoomId(arrangement.rooms[0].id);
    }
    setSwapSourceSeat(null);
  }, [arrangement.rooms, selectedRoomId]);

  const activeRoom: ExamRoom | undefined = useMemo(
    () => arrangement.rooms.find((r) => r.id === selectedRoomId) ?? arrangement.rooms[0],
    [arrangement.rooms, selectedRoomId]
  );

  const searchMatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const matches: Array<{
      roomId: string;
      roomCode: string;
      seatNumber: number;
      sbd: string;
      fullName: string;
      className: string;
    }> = [];
    for (const room of arrangement.rooms) {
      for (const seat of room.seats) {
        if (
          seat.candidate.fullName.toLowerCase().includes(q) ||
          seat.candidate.sbd.toLowerCase().includes(q)
        ) {
          matches.push({
            roomId: room.id,
            roomCode: room.roomCode,
            seatNumber: seat.seatNumber,
            sbd: seat.candidate.sbd,
            fullName: seat.candidate.fullName,
            className: seat.candidate.className,
          });
        }
      }
    }
    return matches.slice(0, 8);
  }, [arrangement.rooms, searchTerm]);

  const handleSeatClick = (seatNumber: number) => {
    if (!activeRoom) return;
    if (swapSourceSeat === null) {
      setSwapSourceSeat(seatNumber);
    } else if (swapSourceSeat === seatNumber) {
      setSwapSourceSeat(null);
    } else {
      onSwapSeats(activeRoom.id, swapSourceSeat, seatNumber);
      setSwapSourceSeat(null);
    }
  };

  if (arrangement.rooms.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Chưa có phòng thi nào được xếp
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Vui lòng thêm thí sinh hoặc điều chỉnh bộ lọc môn thi để tạo danh sách phòng.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="no-print flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Sơ đồ & Kết quả phân phòng thi
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {arrangement.sessionLabel} ·{' '}
            <span className="font-mono tabular-nums">{arrangement.rooms.length}</span> phòng ·{' '}
            <span className="font-mono tabular-nums">{arrangement.totalCandidates}</span> thí sinh
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Lookup */}
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tra cứu nhanh SBD hoặc Tên..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {searchMatches.length > 0 && (
              <div className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                {searchMatches.map((m) => (
                  <button
                    key={`${m.roomId}-${m.seatNumber}`}
                    type="button"
                    onClick={() => {
                      setSelectedRoomId(m.roomId);
                      setSearchTerm('');
                    }}
                    className="flex w-full items-center justify-between border-b border-slate-100 px-3.5 py-2.5 text-left text-sm last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {m.fullName}
                      </div>
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {m.sbd} · {m.className}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {m.roomCode} · Ghế {m.seatNumber}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Printer className="h-4 w-4" />
            In phòng này
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Xuất Excel (.xlsx)
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Room List */}
        <div className="no-print lg:col-span-4 xl:col-span-3">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Danh sách phòng ({arrangement.rooms.length})
              </h2>
            </div>
            <div className="max-h-[640px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {arrangement.rooms.map((room) => {
                const isActive = activeRoom?.id === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      setSelectedRoomId(room.id);
                      setSwapSourceSeat(null);
                    }}
                    className={`w-full px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'bg-blue-50/80 dark:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          isActive
                            ? 'text-blue-700 dark:text-blue-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {room.roomName}
                      </span>
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400">
                        {room.seats.length}/{room.capacity}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">{room.subjectGroup}</span>
                      <span className="ml-2 shrink-0 font-mono tabular-nums">
                        {room.fromSbd}–{room.toSbd}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Active Room Detail */}
        {activeRoom && (
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              {/* Room Header */}
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <p className="hidden print:block text-xs font-medium uppercase text-slate-600">
                    {config.examName} — {config.examSite}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                      {activeRoom.roomName}
                    </h2>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {activeRoom.subjectGroup}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    Sĩ số: {activeRoom.seats.length}/{activeRoom.capacity} thí sinh · Từ SBD {activeRoom.fromSbd} đến {activeRoom.toSbd}
                  </p>
                </div>

                <div className="no-print flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                      viewMode === 'grid'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Sơ đồ chỗ ngồi
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                      viewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    <TableProperties className="h-3.5 w-3.5" />
                    Bảng danh sách
                  </button>
                </div>
              </div>

              {viewMode === 'grid' ? (
                <div className="p-6">
                  {/* Proctor Desk Indicator + Swap Hint */}
                  <div className="mb-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-2 text-xs font-semibold tracking-wide text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      BÀN GIÁM THỊ & BẢNG PHÒNG THI
                    </div>

                    <div className="no-print flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      {swapSourceSeat !== null ? (
                        <span className="font-medium text-blue-700 dark:text-blue-400">
                          Đang chọn ghế #{swapSourceSeat} — bấm vào ghế khác để hoán đổi
                        </span>
                      ) : (
                        <span>Bấm lần lượt 2 ghế để hoán đổi vị trí thí sinh</span>
                      )}
                    </div>
                  </div>

                  {/* Seating Grid */}
                  <div
                    className="grid gap-3"
                    style={{
                      gridTemplateColumns: `repeat(${activeRoom.columns}, minmax(0, 1fr))`,
                    }}
                  >
                    {activeRoom.seats.map((seat) => {
                      const isSelected = swapSourceSeat === seat.seatNumber;
                      return (
                        <button
                          key={seat.seatNumber}
                          type="button"
                          onClick={() => handleSeatClick(seat.seatNumber)}
                          className={`group rounded-lg border p-3 text-left transition-all ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/20 dark:border-blue-400 dark:bg-blue-950/50'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                              Ghế {String(seat.seatNumber).padStart(2, '0')}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                              {seat.candidate.sbd}
                            </span>
                          </div>
                          <div className="mt-1.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {seat.candidate.fullName}
                          </div>
                          <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                            {seat.candidate.className} · {seat.subjectLabel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                        <th className="px-4 py-3">Số ghế</th>
                        <th className="px-3 py-3">Vị trí</th>
                        <th className="px-3 py-3">SBD</th>
                        <th className="px-3 py-3">Họ và tên</th>
                        <th className="px-3 py-3">Ngày sinh</th>
                        <th className="px-3 py-3">Lớp</th>
                        <th className="px-3 py-3">Môn thi</th>
                        <th className="px-4 py-3">Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {activeRoom.seats.map((seat) => (
                        <tr
                          key={seat.seatNumber}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                        >
                          <td className="px-4 py-2.5 font-mono text-xs font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                            {String(seat.seatNumber).padStart(2, '0')}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                            Dãy {seat.col} · Bàn {seat.row}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                            {seat.candidate.sbd}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                            {seat.candidate.fullName}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                            {seat.candidate.dob}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                            {seat.candidate.className}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                            {seat.subjectLabel}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-amber-700 dark:text-amber-400">
                            {seat.candidate.priorityNote || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
