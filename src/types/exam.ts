export type Gender = 'Nam' | 'Nữ';

export const ELECTIVE_SUBJECTS = [
  'Vật lí',
  'Hóa học',
  'Sinh học',
  'Lịch sử',
  'Địa lí',
  'GDKT&PL',
  'Tin học',
  'Công nghệ',
  'Tiếng Anh',
] as const;

export type ElectiveSubject = (typeof ELECTIVE_SUBJECTS)[number];

export type SessionTarget =
  | 'all_mandatory'
  | 'elective_1'
  | 'elective_2'
  | 'single_subject';

export type SortStrategy =
  | 'alphabetical_vi'
  | 'by_subject_then_name'
  | 'interleave_class'
  | 'keep_sbd';

export interface Candidate {
  id: string;
  sbd: string;
  fullName: string;
  dob: string;
  gender: Gender;
  className: string;
  elective1: string;
  elective2: string;
  priorityNote: string;
}

export interface ExamConfig {
  examName: string;
  examSite: string;
  examYear: string;
  sbdPrefix: string;
  sbdStartNumber: number;
  sbdDigits: number;
  roomPrefix: string;
  roomStartNumber: number;
  maxPerRoom: number;
  seatingColumns: number;
  balanceLastRooms: boolean;
  prioritizeSpecialRoom: boolean;
  sessionTarget: SessionTarget;
  selectedSubjectFilter: string;
  sortStrategy: SortStrategy;
}

export interface RoomSeat {
  seatNumber: number;
  row: number;
  col: number;
  candidate: Candidate;
  subjectLabel: string;
}

export interface ExamRoom {
  id: string;
  roomCode: string;
  roomName: string;
  subjectGroup: string;
  capacity: number;
  columns: number;
  seats: RoomSeat[];
  fromSbd: string;
  toSbd: string;
  isSpecialRoom: boolean;
}

export interface ArrangementResult {
  rooms: ExamRoom[];
  totalCandidates: number;
  generatedAt: string;
  sessionLabel: string;
}

export interface ImportRowValidation {
  rowIndex: number;
  candidate: Candidate;
  warnings: string[];
  errors: string[];
}

export interface ImportPreviewData {
  fileName: string;
  sheetName: string;
  totalRows: number;
  validRows: ImportRowValidation[];
  detectedColumns: Record<string, string>;
}

export type ExcelSheetLayout = 'separate_rooms' | 'combined_rooms';

export interface ExcelExportOptions {
  layout: ExcelSheetLayout;
  includeSummarySheet: boolean;
  includeLookupSheet: boolean;
  fileName: string;
}

export const MANDATORY_SUBJECTS = ['Ngữ văn', 'Toán'] as const;

export const ALL_EXAM_SUBJECTS = [
  ...MANDATORY_SUBJECTS,
  ...ELECTIVE_SUBJECTS,
] as const;

export interface PhachConfig {
  subject: string;
  prefix: string;
  startNumber: number;
  digits: number;
}

export interface PhachEntry {
  stt: number;
  phachCode: string;
  roomCode: string;
  roomName: string;
  seatNumber: number;
  sbd: string;
  fullName: string;
  dob: string;
  gender: Gender;
  className: string;
  subject: string;
  priorityNote: string;
}

export interface PhachRoomSummary {
  roomCode: string;
  roomName: string;
  subject: string;
  candidateCount: number;
  fromSbd: string;
  toSbd: string;
  fromPhach: string;
  toPhach: string;
}

export interface PhachResult {
  subject: string;
  entries: PhachEntry[];
  roomSummaries: PhachRoomSummary[];
  fromPhach: string;
  toPhach: string;
}

