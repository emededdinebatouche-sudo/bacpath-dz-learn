export const PAST_EXAM_START_YEAR = 2008;
export const PAST_EXAM_POINTS = 50;

export const PAST_EXAM_BRANCHES = [
  "علوم تجريبية",
  "رياضيات",
  "تقني رياضي",
  "تسيير واقتصاد",
  "آداب وفلسفة",
  "لغات أجنبية",
] as const;

export type PastExamProgressEntry = {
  id: string;
  user_id: string;
  year: number;
  branch: string;
  subject: string;
  points: number;
  created_at: string;
};

export type PastExamProgressInput = Pick<PastExamProgressEntry, "year" | "branch" | "subject">;

export function isPastExamLogged(entries: PastExamProgressEntry[], input: PastExamProgressInput) {
  const subject = input.subject.trim();
  return entries.some(entry =>
    entry.year === input.year &&
    entry.branch === input.branch &&
    entry.subject.trim() === subject
  );
}

export function isPastExamYearValid(year: number, currentYear = new Date().getFullYear()) {
  return Number.isInteger(year) && year >= PAST_EXAM_START_YEAR && year <= currentYear;
}
