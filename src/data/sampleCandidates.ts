import type { Candidate, ExamConfig } from '../types/exam';

export const DEFAULT_EXAM_CONFIG: ExamConfig = {
  examName: 'Kỳ thi Tốt nghiệp THPT năm 2026',
  examSite: 'Điểm thi Trường THPT Thủy Sơn',
  examYear: '2026',
  sbdPrefix: '030',
  sbdStartNumber: 1,
  sbdDigits: 4,
  roomPrefix: 'P.',
  roomStartNumber: 1,
  maxPerRoom: 24,
  seatingColumns: 4,
  balanceLastRooms: true,
  prioritizeSpecialRoom: true,
  sessionTarget: 'all_mandatory',
  selectedSubjectFilter: 'Tiếng Anh',
  sortStrategy: 'alphabetical_vi',
};

const LAST_NAMES = [
  'Nguyễn',
  'Trần',
  'Lê',
  'Phạm',
  'Hoàng',
  'Huỳnh',
  'Phan',
  'Vũ',
  'Võ',
  'Đặng',
  'Bùi',
  'Đỗ',
  'Hồ',
  'Ngô',
  'Dương',
  'Lý',
];

const MALE_MIDDLE = ['Văn', 'Minh', 'Đức', 'Quốc', 'Anh', 'Gia', 'Hữu', 'Hoàng', 'Tuấn', 'Bảo'];
const FEMALE_MIDDLE = ['Thị', 'Ngọc', 'Phương', 'Thanh', 'Thảo', 'Minh', 'Khánh', 'Thu', 'Hồng', 'Gia'];

const MALE_FIRST = [
  'An',
  'Bình',
  'Cường',
  'Dũng',
  'Đạt',
  'Đức',
  'Hải',
  'Hiếu',
  'Hoàng',
  'Hùng',
  'Huy',
  'Khang',
  'Khánh',
  'Khoa',
  'Kiên',
  'Lâm',
  'Long',
  'Mạnh',
  'Minh',
  'Nam',
  'Nghĩa',
  'Phong',
  'Phúc',
  'Quân',
  'Quang',
  'Sơn',
  'Tài',
  'Thắng',
  'Thành',
  'Thịnh',
  'Toàn',
  'Trung',
  'Tú',
  'Tuấn',
  'Tùng',
  'Việt',
  'Vinh',
];

const FEMALE_FIRST = [
  'An',
  'Anh',
  'Ánh',
  'Bích',
  'Chi',
  'Diệp',
  'Dương',
  'Giang',
  'Hà',
  'Hân',
  'Hằng',
  'Hiền',
  'Hoa',
  'Hương',
  'Khánh',
  'Lan',
  'Linh',
  'Loan',
  'Ly',
  'Mai',
  'My',
  'Ngân',
  'Ngọc',
  'Nhi',
  'Nhung',
  'Phương',
  'Quyên',
  'Quỳnh',
  'Tâm',
  'Thảo',
  'Thư',
  'Thương',
  'Trang',
  'Trinh',
  'Uyên',
  'Vân',
  'Vy',
  'Yến',
];

const SUBJECT_PAIRS: Array<[string, string]> = [
  ['Vật lí', 'Hóa học'],
  ['Vật lí', 'Tiếng Anh'],
  ['Hóa học', 'Sinh học'],
  ['Lịch sử', 'Địa lí'],
  ['Địa lí', 'GDKT&PL'],
  ['Lịch sử', 'Tiếng Anh'],
  ['Vật lí', 'Tin học'],
  ['Tiếng Anh', 'GDKT&PL'],
  ['Hóa học', 'Tiếng Anh'],
  ['Tin học', 'Công nghệ'],
];

const CLASSES = ['12A1', '12A2', '12A3', '12A4', '12A5'];

export function createSampleCandidates(count = 120): Candidate[] {
  const list: Candidate[] = [];

  for (let i = 0; i < count; i++) {
    const isFemale = (i * 7 + 3) % 10 < 5;
    const lastName = LAST_NAMES[(i * 5 + 2) % LAST_NAMES.length];
    const middleName = isFemale
      ? FEMALE_MIDDLE[(i * 3 + 1) % FEMALE_MIDDLE.length]
      : MALE_MIDDLE[(i * 3 + 4) % MALE_MIDDLE.length];
    const firstName = isFemale
      ? FEMALE_FIRST[(i * 11 + 5) % FEMALE_FIRST.length]
      : MALE_FIRST[(i * 13 + 2) % MALE_FIRST.length];

    const className = CLASSES[Math.floor(i / 24) % CLASSES.length];
    const pair = SUBJECT_PAIRS[(i * 3 + Math.floor(i / 24)) % SUBJECT_PAIRS.length];

    const month = ((i * 5) % 12) + 1;
    const day = ((i * 7) % 28) + 1;
    const dob = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/2008`;

    let priorityNote = '';
    if (i === 14 || i === 73) {
      priorityNote = 'Phòng tầng 1 (hỗ trợ đi lại)';
    }

    list.push({
      id: `cand-${String(i + 1).padStart(4, '0')}`,
      sbd: `030${String(i + 1).padStart(4, '0')}`,
      fullName: `${lastName} ${middleName} ${firstName}`,
      dob,
      gender: isFemale ? 'Nữ' : 'Nam',
      className,
      elective1: pair[0],
      elective2: pair[1],
      priorityNote,
    });
  }

  return list;
}
