import {
  MANDATORY_SUBJECTS,
  type ArrangementResult,
  type Candidate,
  type ExamConfig,
  type ExamRoom,
  type PhachConfig,
  type PhachEntry,
  type PhachResult,
  type PhachRoomSummary,
  type RoomSeat,
} from '../types/exam';

export function splitVietnameseName(fullName: string): {
  firstName: string;
  middleAndLast: string;
} {
  const parts = fullName.trim().replace(/\s+/g, ' ').split(' ');
  if (parts.length <= 1) {
    return { firstName: parts[0] || '', middleAndLast: '' };
  }
  const firstName = parts[parts.length - 1];
  const middleAndLast = parts.slice(0, -1).join(' ');
  return { firstName, middleAndLast };
}

export function compareVietnameseNames(a: string, b: string): number {
  const pa = splitVietnameseName(a);
  const pb = splitVietnameseName(b);
  const firstCmp = pa.firstName.localeCompare(pb.firstName, 'vi', {
    sensitivity: 'base',
  });
  if (firstCmp !== 0) return firstCmp;
  return pa.middleAndLast.localeCompare(pb.middleAndLast, 'vi', {
    sensitivity: 'base',
  });
}

export function generateSBDs(
  candidates: Candidate[],
  prefix: string,
  startNumber: number,
  digits: number,
  sortByName = true
): Candidate[] {
  const sorted = [...candidates];
  if (sortByName) {
    sorted.sort((a, b) => compareVietnameseNames(a.fullName, b.fullName));
  }
  return sorted.map((c, idx) => {
    const numStr = String(startNumber + idx).padStart(digits, '0');
    return {
      ...c,
      sbd: `${prefix}${numStr}`,
    };
  });
}

function interleaveByClass(candidates: Candidate[]): Candidate[] {
  const buckets = new Map<string, Candidate[]>();
  const sorted = [...candidates].sort((a, b) =>
    compareVietnameseNames(a.fullName, b.fullName)
  );

  for (const c of sorted) {
    const key = c.className.trim() || 'Khác';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(c);
  }

  const keys = Array.from(buckets.keys()).sort((a, b) =>
    a.localeCompare(b, 'vi')
  );
  const result: Candidate[] = [];
  let remaining = true;
  while (remaining) {
    remaining = false;
    for (const k of keys) {
      const arr = buckets.get(k)!;
      if (arr.length > 0) {
        result.push(arr.shift()!);
        if (arr.length > 0) remaining = true;
      }
    }
  }
  return result;
}

function chunkCandidatesBalanced(
  list: Candidate[],
  maxPerRoom: number,
  balanceLastRooms: boolean
): Candidate[][] {
  if (list.length === 0) return [];
  const cap = Math.max(1, maxPerRoom);
  const roomCount = Math.ceil(list.length / cap);

  if (!balanceLastRooms || roomCount <= 1) {
    const chunks: Candidate[][] = [];
    for (let i = 0; i < list.length; i += cap) {
      chunks.push(list.slice(i, i + cap));
    }
    return chunks;
  }

  const baseSize = Math.floor(list.length / roomCount);
  const extra = list.length % roomCount;
  const chunks: Candidate[][] = [];
  let offset = 0;
  for (let r = 0; r < roomCount; r++) {
    const size = baseSize + (r < extra ? 1 : 0);
    chunks.push(list.slice(offset, offset + size));
    offset += size;
  }
  return chunks;
}

export function getSessionLabel(config: ExamConfig): string {
  switch (config.sessionTarget) {
    case 'all_mandatory':
      return 'Buổi thi Chung (Ngữ văn / Toán)';
    case 'elective_1':
      return 'Bài thi Tự chọn - Ca 1 (Theo môn)';
    case 'elective_2':
      return 'Bài thi Tự chọn - Ca 2 (Theo môn)';
    case 'single_subject':
      return `Môn thi riêng: ${config.selectedSubjectFilter}`;
  }
}

function getSubjectForCandidate(
  c: Candidate,
  config: ExamConfig
): string {
  switch (config.sessionTarget) {
    case 'all_mandatory':
      return 'Ngữ văn & Toán';
    case 'elective_1':
      return c.elective1 || 'Chưa đăng ký';
    case 'elective_2':
      return c.elective2 || 'Chưa đăng ký';
    case 'single_subject':
      return config.selectedSubjectFilter;
  }
}

export function arrangeExamRooms(
  candidates: Candidate[],
  config: ExamConfig
): ArrangementResult {
  let pool = [...candidates];

  if (config.sessionTarget === 'single_subject') {
    const targetSub = config.selectedSubjectFilter;
    pool = pool.filter(
      (c) => c.elective1 === targetSub || c.elective2 === targetSub
    );
  }

  const sortGroup = (items: Candidate[]): Candidate[] => {
    const arr = [...items];
    if (config.sortStrategy === 'keep_sbd') {
      return arr.sort((a, b) => a.sbd.localeCompare(b.sbd, 'vi', { numeric: true }));
    }
    if (config.sortStrategy === 'interleave_class') {
      return interleaveByClass(arr);
    }
    return arr.sort((a, b) => compareVietnameseNames(a.fullName, b.fullName));
  };

  let groups: Array<{ subjectGroup: string; items: Candidate[]; isSpecial?: boolean }> = [];

  // Extract priority special-needs candidates if configured
  let specialPool: Candidate[] = [];
  if (config.prioritizeSpecialRoom) {
    specialPool = pool.filter((c) => c.priorityNote.trim().length > 0);
    pool = pool.filter((c) => c.priorityNote.trim().length === 0);
  }

  const shouldGroupBySubject =
    config.sortStrategy === 'by_subject_then_name' ||
    config.sessionTarget === 'elective_1' ||
    config.sessionTarget === 'elective_2';

  if (shouldGroupBySubject && config.sessionTarget !== 'all_mandatory' && config.sessionTarget !== 'single_subject') {
    const bySub = new Map<string, Candidate[]>();
    for (const c of pool) {
      const sub = getSubjectForCandidate(c, config);
      if (!bySub.has(sub)) bySub.set(sub, []);
      bySub.get(sub)!.push(c);
    }
    const sortedSubjects = Array.from(bySub.keys()).sort((a, b) =>
      a.localeCompare(b, 'vi')
    );
    for (const sub of sortedSubjects) {
      groups.push({
        subjectGroup: sub,
        items: sortGroup(bySub.get(sub)!),
      });
    }
  } else {
    groups.push({
      subjectGroup:
        config.sessionTarget === 'single_subject'
          ? config.selectedSubjectFilter
          : 'Tất cả môn chung',
      items: sortGroup(pool),
    });
  }

  if (specialPool.length > 0) {
    groups.unshift({
      subjectGroup: 'Phòng ưu tiên (Tầng 1)',
      items: sortGroup(specialPool),
      isSpecial: true,
    });
  }

  const rooms: ExamRoom[] = [];
  let roomNum = config.roomStartNumber;
  const cols = Math.max(2, Math.min(6, config.seatingColumns));

  for (const group of groups) {
    const chunks = chunkCandidatesBalanced(
      group.items,
      config.maxPerRoom,
      config.balanceLastRooms
    );
    for (const chunk of chunks) {
      const roomCode = `${config.roomPrefix}${String(roomNum).padStart(2, '0')}`;
      const seats: RoomSeat[] = chunk.map((cand, idx) => {
        const seatNumber = idx + 1;
        const row = Math.floor(idx / cols) + 1;
        const col = (idx % cols) + 1;
        return {
          seatNumber,
          row,
          col,
          candidate: cand,
          subjectLabel: getSubjectForCandidate(cand, config),
        };
      });

      const sbds = chunk.map((c) => c.sbd).filter(Boolean).sort();
      rooms.push({
        id: `room-${roomNum}`,
        roomCode,
        roomName: `Phòng ${roomCode}`,
        subjectGroup: group.subjectGroup,
        capacity: config.maxPerRoom,
        columns: cols,
        seats,
        fromSbd: sbds[0] || '—',
        toSbd: sbds[sbds.length - 1] || '—',
        isSpecialRoom: Boolean(group.isSpecial),
      });
      roomNum++;
    }
  }

  return {
    rooms,
    totalCandidates: rooms.reduce((acc, r) => acc + r.seats.length, 0),
    generatedAt: new Date().toISOString(),
    sessionLabel: getSessionLabel(config),
  };
}

export function assignPhachForSubject(
  candidates: Candidate[],
  config: ExamConfig,
  phachConfig: PhachConfig
): PhachResult {
  const isMandatory = (MANDATORY_SUBJECTS as readonly string[]).includes(
    phachConfig.subject
  );

  const subjectArrangeConfig: ExamConfig = {
    ...config,
    sessionTarget: isMandatory ? 'all_mandatory' : 'single_subject',
    selectedSubjectFilter: phachConfig.subject,
  };

  const arrangement = arrangeExamRooms(candidates, subjectArrangeConfig);
  const digits = Math.max(1, Math.min(8, phachConfig.digits));
  const prefix = phachConfig.prefix.trim();

  let runningIndex = 0;
  const entries: PhachEntry[] = [];
  const roomSummaries: PhachRoomSummary[] = [];

  for (const room of arrangement.rooms) {
    const roomEntries: PhachEntry[] = [];

    for (const seat of room.seats) {
      const seqNum = phachConfig.startNumber + runningIndex;
      const phachCode = `${prefix}${String(seqNum).padStart(digits, '0')}`;
      runningIndex++;

      const entry: PhachEntry = {
        stt: runningIndex,
        phachCode,
        roomCode: room.roomCode,
        roomName: room.roomName,
        seatNumber: seat.seatNumber,
        sbd: seat.candidate.sbd,
        fullName: seat.candidate.fullName,
        dob: seat.candidate.dob,
        gender: seat.candidate.gender,
        className: seat.candidate.className,
        subject: phachConfig.subject,
        priorityNote: seat.candidate.priorityNote,
      };
      roomEntries.push(entry);
      entries.push(entry);
    }

    if (roomEntries.length > 0) {
      roomSummaries.push({
        roomCode: room.roomCode,
        roomName: room.roomName,
        subject: phachConfig.subject,
        candidateCount: roomEntries.length,
        fromSbd: room.fromSbd,
        toSbd: room.toSbd,
        fromPhach: roomEntries[0].phachCode,
        toPhach: roomEntries[roomEntries.length - 1].phachCode,
      });
    }
  }

  return {
    subject: phachConfig.subject,
    entries,
    roomSummaries,
    fromPhach: entries[0]?.phachCode ?? '—',
    toPhach: entries[entries.length - 1]?.phachCode ?? '—',
  };
}

