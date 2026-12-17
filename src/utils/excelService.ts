import * as XLSX from 'xlsx';
import type {
  ArrangementResult,
  Candidate,
  ExamConfig,
  ExcelExportOptions,
  Gender,
  ImportPreviewData,
  ImportRowValidation,
  PhachResult,
} from '../types/exam';

function normalizeKey(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function formatExcelDate(value: unknown): string {
  if (typeof value === 'number' && value > 20000 && value < 70000) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      const dd = String(parsed.d).padStart(2, '0');
      const mm = String(parsed.m).padStart(2, '0');
      return `${dd}/${mm}/${parsed.y}`;
    }
  }
  const str = String(value ?? '').trim();
  if (!str) return '';
  return str;
}

function normalizeGender(value: unknown): Gender {
  const norm = normalizeKey(String(value ?? ''));
  if (norm === 'nu' || norm === 'f' || norm === 'female' || norm === '0') {
    return 'Nữ';
  }
  return 'Nam';
}

function sanitizeSheetName(name: string): string {
  // Excel sheet names cannot contain \ / ? * [ ] : and max 31 chars
  const cleaned = name.replace(/[\\/?*[\]:]/g, '-').trim();
  return (cleaned || 'Phong').slice(0, 31);
}

export function downloadExcelTemplate(): void {
  const wb = XLSX.utils.book_new();

  const headers = [
    'STT',
    'SBD',
    'Họ và tên',
    'Ngày sinh',
    'Giới tính',
    'Lớp',
    'Môn tự chọn 1',
    'Môn tự chọn 2',
    'Ghi chú ưu tiên',
  ];

  const sampleRows = [
    [1, '0300001', 'Nguyễn Minh An', '15/03/2008', 'Nam', '12A1', 'Vật lí', 'Hóa học', ''],
    [2, '0300002', 'Trần Thị Bảo Châu', '22/07/2008', 'Nữ', '12A1', 'Vật lí', 'Tiếng Anh', ''],
    [3, '0300003', 'Lê Hoàng Dũng', '09/11/2008', 'Nam', '12A2', 'Lịch sử', 'Địa lí', ''],
    [4, '0300004', 'Phạm Ngọc Hân', '04/01/2008', 'Nữ', '12A3', 'Hóa học', 'Sinh học', 'Phòng tầng 1 (hỗ trợ đi lại)'],
    [5, '0300005', 'Vũ Quốc Khánh', '19/09/2008', 'Nam', '12A4', 'Tiếng Anh', 'GDKT&PL', ''],
  ];

  const ws1 = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
  ws1['!cols'] = [
    { wch: 6 },
    { wch: 12 },
    { wch: 24 },
    { wch: 14 },
    { wch: 11 },
    { wch: 10 },
    { wch: 16 },
    { wch: 16 },
    { wch: 28 },
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'DanhSachThiSinh');

  const guideRows = [
    ['HƯỚNG DẪN NHẬP DANH SÁCH THÍ SINH THI THPT'],
    [''],
    ['Tên cột', 'Bắt buộc', 'Mô tả & Định dạng gợi ý'],
    ['SBD', 'Không', 'Số báo danh (có thể để trống để phần mềm tự đánh SBD theo ABC)'],
    ['Họ và tên', 'Có', 'Họ và tên đầy đủ (hỗ trợ tách cột Họ đệm + Tên nếu file có sẵn)'],
    ['Ngày sinh', 'Không', 'Định dạng dd/mm/yyyy (VD: 15/03/2008)'],
    ['Giới tính', 'Không', 'Nam hoặc Nữ'],
    ['Lớp', 'Không', 'Tên lớp đang học (VD: 12A1, 12A2...)'],
    ['Môn tự chọn 1', 'Không', 'Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí, GDKT&PL, Tin học, Công nghệ, Tiếng Anh'],
    ['Môn tự chọn 2', 'Không', 'Môn tự chọn thứ 2 của thí sinh'],
    ['Ghi chú ưu tiên', 'Không', 'Ghi chú thí sinh cần xếp phòng tầng 1 hoặc hỗ trợ đặc biệt'],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(guideRows);
  ws2['!cols'] = [{ wch: 20 }, { wch: 12 }, { wch: 64 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'HuongDan');

  XLSX.writeFile(wb, 'Mau_Danh_Sach_Thi_Sinh_THPT.xlsx');
}

export async function parseExcelFile(file: File): Promise<ImportPreviewData> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) {
    throw new Error('File Excel không chứa trang tính (sheet) nào.');
  }

  const ws = wb.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
    defval: '',
    raw: true,
  });

  if (rawRows.length === 0) {
    throw new Error('Trang tính đầu tiên không có dữ liệu thí sinh.');
  }

  const firstRowKeys = Object.keys(rawRows[0]);
  const keyMap = new Map<string, string>();
  for (const k of firstRowKeys) {
    keyMap.set(normalizeKey(k), k);
  }

  const findCol = (aliases: string[]): string | null => {
    for (const alias of aliases) {
      const found = keyMap.get(normalizeKey(alias));
      if (found) return found;
    }
    return null;
  };

  const colSbd = findCol(['sbd', 'sobaodanh', 'masv', 'mathisinh']);
  const colFullName = findCol(['hovaten', 'hoten', 'fullname', 'name', 'thisinh']);
  const colLastName = findCol(['ho', 'hodem', 'holot']);
  const colFirstName = findCol(['ten', 'firstname']);
  const colDob = findCol(['ngaysinh', 'dob', 'namsinh', 'ngaythangnamsinh']);
  const colGender = findCol(['gioitinh', 'phai', 'gender', 'sex']);
  const colClass = findCol(['lop', 'class', 'donvi', 'lop12']);
  const colElec1 = findCol(['montuchon1', 'tuchon1', 'mon1', 'mon3', 'tohop1']);
  const colElec2 = findCol(['montuchon2', 'tuchon2', 'mon2', 'mon4', 'tohop2']);
  const colNote = findCol(['ghichu', 'ghichuuutien', 'uutien', 'note', 'phongdacbiet']);

  const detectedColumns: Record<string, string> = {};
  if (colSbd) detectedColumns['SBD'] = colSbd;
  if (colFullName) detectedColumns['Họ và tên'] = colFullName;
  else if (colLastName || colFirstName) {
    detectedColumns['Họ và tên'] = [colLastName, colFirstName].filter(Boolean).join(' + ');
  }
  if (colDob) detectedColumns['Ngày sinh'] = colDob;
  if (colGender) detectedColumns['Giới tính'] = colGender;
  if (colClass) detectedColumns['Lớp'] = colClass;
  if (colElec1) detectedColumns['Môn tự chọn 1'] = colElec1;
  if (colElec2) detectedColumns['Môn tự chọn 2'] = colElec2;
  if (colNote) detectedColumns['Ghi chú'] = colNote;

  const seenSbd = new Set<string>();
  const validRows: ImportRowValidation[] = [];

  rawRows.forEach((row, idx) => {
    const rawName = colFullName
      ? String(row[colFullName] ?? '').trim()
      : `${colLastName ? String(row[colLastName] ?? '').trim() : ''} ${
          colFirstName ? String(row[colFirstName] ?? '').trim() : ''
        }`.trim();

    const sbd = colSbd ? String(row[colSbd] ?? '').trim() : '';
    const dob = colDob ? formatExcelDate(row[colDob]) : '';
    const gender = colGender ? normalizeGender(row[colGender]) : 'Nam';
    const className = colClass ? String(row[colClass] ?? '').trim() : '';
    const elective1 = colElec1 ? String(row[colElec1] ?? '').trim() : '';
    const elective2 = colElec2 ? String(row[colElec2] ?? '').trim() : '';
    const priorityNote = colNote ? String(row[colNote] ?? '').trim() : '';

    // Skip completely empty rows
    if (!rawName && !sbd && !className) {
      return;
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!rawName) {
      errors.push('Thiếu họ và tên');
    }
    if (!sbd) {
      warnings.push('Chưa có SBD (có thể đánh tự động)');
    } else if (seenSbd.has(sbd)) {
      warnings.push(`Trùng SBD ${sbd} trong file`);
    } else {
      seenSbd.add(sbd);
    }

    if (!elective1 && !elective2) {
      warnings.push('Chưa có môn tự chọn');
    }

    validRows.push({
      rowIndex: idx + 2,
      candidate: {
        id: `imp-${Date.now()}-${idx}`,
        sbd,
        fullName: rawName.replace(/\s+/g, ' '),
        dob: dob || '01/01/2008',
        gender,
        className: className || '12A1',
        elective1: elective1 || 'Vật lí',
        elective2: elective2 || 'Tiếng Anh',
        priorityNote,
      },
      warnings,
      errors,
    });
  });

  return {
    fileName: file.name,
    sheetName,
    totalRows: validRows.length,
    validRows,
    detectedColumns,
  };
}

export function exportCandidatesToExcel(
  candidates: Candidate[],
  examName: string
): void {
  const wb = XLSX.utils.book_new();
  const rows = candidates.map((c, idx) => [
    idx + 1,
    c.sbd,
    c.fullName,
    c.dob,
    c.gender,
    c.className,
    c.elective1,
    c.elective2,
    c.priorityNote,
  ]);

  const ws = XLSX.utils.aoa_to_sheet([
    [examName.toUpperCase()],
    ['DANH SÁCH THÍ SINH ĐĂNG KÝ DỰ THI'],
    [],
    [
      'STT',
      'SBD',
      'Họ và tên',
      'Ngày sinh',
      'Giới tính',
      'Lớp',
      'Môn tự chọn 1',
      'Môn tự chọn 2',
      'Ghi chú ưu tiên',
    ],
    ...rows,
  ]);

  ws['!cols'] = [
    { wch: 6 },
    { wch: 12 },
    { wch: 24 },
    { wch: 14 },
    { wch: 10 },
    { wch: 10 },
    { wch: 16 },
    { wch: 16 },
    { wch: 28 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'DanhSachThiSinh');
  XLSX.writeFile(wb, 'Danh_Sach_Thi_Sinh_THPT.xlsx');
}

export function exportArrangementToExcel(
  arrangement: ArrangementResult,
  config: ExamConfig,
  options: ExcelExportOptions
): void {
  const wb = XLSX.utils.book_new();

  // 1. Summary sheet
  if (options.includeSummarySheet) {
    const summaryHeader = [
      'STT',
      'Mã phòng',
      'Tên phòng',
      'Môn / Nhóm thi',
      'Số thí sinh',
      'Sức chứa',
      'Từ SBD',
      'Đến SBD',
      'Loại phòng',
    ];
    const summaryRows = arrangement.rooms.map((room, idx) => [
      idx + 1,
      room.roomCode,
      room.roomName,
      room.subjectGroup,
      room.seats.length,
      room.capacity,
      room.fromSbd,
      room.toSbd,
      room.isSpecialRoom ? 'Ưu tiên (Tầng 1)' : 'Tiêu chuẩn',
    ]);

    const wsSummary = XLSX.utils.aoa_to_sheet([
      [config.examName.toUpperCase()],
      [config.examSite],
      [`Buổi thi: ${arrangement.sessionLabel}`],
      [`Tổng số phòng: ${arrangement.rooms.length} | Tổng thí sinh: ${arrangement.totalCandidates}`],
      [],
      summaryHeader,
      ...summaryRows,
    ]);
    wsSummary['!cols'] = [
      { wch: 6 },
      { wch: 12 },
      { wch: 14 },
      { wch: 24 },
      { wch: 13 },
      { wch: 11 },
      { wch: 12 },
      { wch: 12 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Tong_Hop_Phong');
  }

  // 2. Candidate lookup sheet
  if (options.includeLookupSheet) {
    const flatRows: Array<Array<string | number>> = [];
    for (const room of arrangement.rooms) {
      for (const seat of room.seats) {
        flatRows.push([
          seat.candidate.sbd,
          seat.candidate.fullName,
          seat.candidate.dob,
          seat.candidate.gender,
          seat.candidate.className,
          room.roomCode,
          seat.seatNumber,
          `Dãy ${seat.col} - Bàn ${seat.row}`,
          seat.subjectLabel,
          seat.candidate.elective1,
          seat.candidate.elective2,
          seat.candidate.priorityNote,
        ]);
      }
    }
    flatRows.sort((a, b) =>
      String(a[0]).localeCompare(String(b[0]), 'vi', { numeric: true })
    );

    const indexedRows = flatRows.map((row, i) => [i + 1, ...row]);
    const wsLookup = XLSX.utils.aoa_to_sheet([
      [config.examName.toUpperCase()],
      [`BẢNG TRA CỨU PHÒNG THI — ${arrangement.sessionLabel}`],
      [],
      [
        'STT',
        'SBD',
        'Họ và tên',
        'Ngày sinh',
        'Giới tính',
        'Lớp',
        'Phòng thi',
        'Số ghế',
        'Vị trí chỗ ngồi',
        'Môn thi ca này',
        'Tự chọn 1',
        'Tự chọn 2',
        'Ghi chú',
      ],
      ...indexedRows,
    ]);
    wsLookup['!cols'] = [
      { wch: 6 },
      { wch: 12 },
      { wch: 24 },
      { wch: 13 },
      { wch: 10 },
      { wch: 9 },
      { wch: 11 },
      { wch: 9 },
      { wch: 16 },
      { wch: 20 },
      { wch: 14 },
      { wch: 14 },
      { wch: 24 },
    ];
    XLSX.utils.book_append_sheet(wb, wsLookup, 'Tra_Cuu_Thi_Sinh');
  }

  // 3. Detailed room sheets
  if (options.layout === 'separate_rooms') {
    const usedSheetNames = new Set<string>(wb.SheetNames);
    for (const room of arrangement.rooms) {
      let sheetTitle = sanitizeSheetName(room.roomCode);
      let suffix = 1;
      while (usedSheetNames.has(sheetTitle)) {
        sheetTitle = sanitizeSheetName(`${room.roomCode}_${suffix++}`);
      }
      usedSheetNames.add(sheetTitle);

      const studentRows = room.seats.map((seat) => [
        seat.seatNumber,
        seat.candidate.sbd,
        seat.candidate.fullName,
        seat.candidate.dob,
        seat.candidate.gender,
        seat.candidate.className,
        seat.subjectLabel,
        '', // Ký tên
        seat.candidate.priorityNote,
      ]);

      const wsRoom = XLSX.utils.aoa_to_sheet([
        [config.examName.toUpperCase()],
        [config.examSite],
        [`DANH SÁCH PHÒNG THI: ${room.roomName.toUpperCase()} — Môn/Nhóm: ${room.subjectGroup}`],
        [`Sĩ số: ${room.seats.length}/${room.capacity} thí sinh | Từ SBD ${room.fromSbd} đến ${room.toSbd}`],
        [],
        [
          'Số ghế',
          'SBD',
          'Họ và tên',
          'Ngày sinh',
          'Giới tính',
          'Lớp',
          'Môn thi',
          'Thí sinh ký tên',
          'Ghi chú',
        ],
        ...studentRows,
      ]);
      wsRoom['!cols'] = [
        { wch: 8 },
        { wch: 12 },
        { wch: 25 },
        { wch: 13 },
        { wch: 10 },
        { wch: 9 },
        { wch: 20 },
        { wch: 18 },
        { wch: 24 },
      ];
      XLSX.utils.book_append_sheet(wb, wsRoom, sheetTitle);
    }
  } else {
    const combinedRows: Array<Array<string | number>> = [
      [config.examName.toUpperCase()],
      [config.examSite],
      [`CHI TIẾT DANH SÁCH TỪNG PHÒNG THI — ${arrangement.sessionLabel}`],
      [],
    ];

    for (const room of arrangement.rooms) {
      combinedRows.push([
        `PHÒNG ${room.roomCode}`,
        `Nhóm: ${room.subjectGroup}`,
        `Sĩ số: ${room.seats.length}/${room.capacity}`,
        `SBD: ${room.fromSbd} - ${room.toSbd}`,
      ]);
      combinedRows.push([
        'Số ghế',
        'SBD',
        'Họ và tên',
        'Ngày sinh',
        'Giới tính',
        'Lớp',
        'Môn thi',
        'Vị trí ngồi',
        'Ghi chú',
      ]);
      for (const seat of room.seats) {
        combinedRows.push([
          seat.seatNumber,
          seat.candidate.sbd,
          seat.candidate.fullName,
          seat.candidate.dob,
          seat.candidate.gender,
          seat.candidate.className,
          seat.subjectLabel,
          `Dãy ${seat.col} - Bàn ${seat.row}`,
          seat.candidate.priorityNote,
        ]);
      }
      combinedRows.push([]);
    }

    const wsCombined = XLSX.utils.aoa_to_sheet(combinedRows);
    wsCombined['!cols'] = [
      { wch: 12 },
      { wch: 16 },
      { wch: 25 },
      { wch: 14 },
      { wch: 10 },
      { wch: 10 },
      { wch: 20 },
      { wch: 16 },
      { wch: 24 },
    ];
    XLSX.utils.book_append_sheet(wb, wsCombined, 'Chi_Tiet_Tung_Phong');
  }

  const finalName = options.fileName.endsWith('.xlsx')
    ? options.fileName
    : `${options.fileName}.xlsx`;
  XLSX.writeFile(wb, finalName);
}

export function exportPhachToExcel(
  phachResult: PhachResult,
  config: ExamConfig,
  separateRoomSheets = false
): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary of Phách range by room
  const summaryRows = phachResult.roomSummaries.map((r, idx) => [
    idx + 1,
    r.roomCode,
    r.roomName,
    r.subject,
    r.candidateCount,
    r.fromSbd,
    r.toSbd,
    r.fromPhach,
    r.toPhach,
  ]);

  const wsSummary = XLSX.utils.aoa_to_sheet([
    [config.examName.toUpperCase()],
    [config.examSite],
    [`BẢNG TỔNG HỢP ĐÁNH PHÁCH THEO PHÒNG — MÔN: ${phachResult.subject.toUpperCase()}`],
    [
      `Tổng số phòng: ${phachResult.roomSummaries.length} | Tổng thí sinh: ${phachResult.entries.length} | Phách liên tục: ${phachResult.fromPhach} → ${phachResult.toPhach}`,
    ],
    [],
    [
      'STT',
      'Mã phòng',
      'Tên phòng',
      'Môn thi',
      'Sĩ số',
      'Từ SBD',
      'Đến SBD',
      'Từ số phách',
      'Đến số phách',
    ],
    ...summaryRows,
  ]);
  wsSummary['!cols'] = [
    { wch: 6 },
    { wch: 11 },
    { wch: 14 },
    { wch: 18 },
    { wch: 9 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Tong_Hop_Phach_Phong');

  // Sheet 2: Master continuous Phách list
  const detailRows = phachResult.entries.map((e) => [
    e.stt,
    e.roomCode,
    e.seatNumber,
    e.sbd,
    e.fullName,
    e.dob,
    e.className,
    e.subject,
    e.phachCode,
    '', // Điểm bài thi (trống để nhập)
    e.priorityNote,
  ]);

  const wsDetail = XLSX.utils.aoa_to_sheet([
    [config.examName.toUpperCase()],
    [config.examSite],
    [`BẢNG GHI PHÁCH LIÊN TỤC THEO DANH SÁCH PHÒNG — MÔN: ${phachResult.subject.toUpperCase()}`],
    [],
    [
      'STT',
      'Phòng thi',
      'Số ghế',
      'SBD',
      'Họ và tên',
      'Ngày sinh',
      'Lớp',
      'Môn thi',
      'Số phách',
      'Điểm bài thi',
      'Ghi chú',
    ],
    ...detailRows,
  ]);
  wsDetail['!cols'] = [
    { wch: 6 },
    { wch: 11 },
    { wch: 9 },
    { wch: 12 },
    { wch: 24 },
    { wch: 13 },
    { wch: 9 },
    { wch: 16 },
    { wch: 14 },
    { wch: 14 },
    { wch: 24 },
  ];
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Bang_Danh_Phach');

  // Optional: 1 sheet per room
  if (separateRoomSheets) {
    const used = new Set<string>(wb.SheetNames);
    for (const roomSum of phachResult.roomSummaries) {
      let title = sanitizeSheetName(`Phach_${roomSum.roomCode}`);
      let k = 1;
      while (used.has(title)) {
        title = sanitizeSheetName(`Phach_${roomSum.roomCode}_${k++}`);
      }
      used.add(title);

      const items = phachResult.entries
        .filter((e) => e.roomCode === roomSum.roomCode)
        .map((e, i) => [
          i + 1,
          e.seatNumber,
          e.sbd,
          e.fullName,
          e.className,
          e.phachCode,
          '',
        ]);

      const wsRoom = XLSX.utils.aoa_to_sheet([
        [config.examName.toUpperCase()],
        [config.examSite],
        [`BIÊN BẢN ĐÁNH PHÁCH ${roomSum.roomName.toUpperCase()} — MÔN: ${roomSum.subject.toUpperCase()}`],
        [`Khoảng phách: ${roomSum.fromPhach} → ${roomSum.toPhach} | Sĩ số: ${roomSum.candidateCount}`],
        [],
        ['STT', 'Số ghế', 'SBD', 'Họ và tên', 'Lớp', 'Số phách', 'Ghi chú'],
        ...items,
      ]);
      wsRoom['!cols'] = [
        { wch: 6 },
        { wch: 9 },
        { wch: 12 },
        { wch: 24 },
        { wch: 9 },
        { wch: 14 },
        { wch: 20 },
      ];
      XLSX.utils.book_append_sheet(wb, wsRoom, title);
    }
  }

  const safeSub = sanitizeSheetName(phachResult.subject).replace(/\s+/g, '_');
  XLSX.writeFile(wb, `Danh_Phach_${safeSub}_${config.examYear}.xlsx`);
}

