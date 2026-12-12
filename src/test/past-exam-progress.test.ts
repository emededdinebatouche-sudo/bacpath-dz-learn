import { describe, expect, it } from "vitest";
import {
  isPastExamLogged,
  isPastExamYearValid,
  PAST_EXAM_POINTS,
  type PastExamProgressEntry,
} from "@/lib/past-exam-progress";

const entry: PastExamProgressEntry = {
  id: "1",
  user_id: "student-1",
  year: 2025,
  branch: "علوم تجريبية",
  subject: "علوم طبيعية",
  points: PAST_EXAM_POINTS,
  created_at: new Date().toISOString(),
};

describe("manual past exam tracker", () => {
  it("awards exactly 50 points for each newly logged subject", () => {
    expect(PAST_EXAM_POINTS).toBe(50);
  });

  it("recognizes an already logged year, branch and subject", () => {
    expect(isPastExamLogged([entry], { year: 2025, branch: "علوم تجريبية", subject: " علوم طبيعية " })).toBe(true);
    expect(isPastExamLogged([entry], { year: 2024, branch: "علوم تجريبية", subject: "علوم طبيعية" })).toBe(false);
    expect(isPastExamLogged([entry], { year: 2025, branch: "علوم تجريبية", subject: "رياضيات" })).toBe(false);
  });

  it("accepts years from 2008 through the current year only", () => {
    expect(isPastExamYearValid(2007, 2026)).toBe(false);
    expect(isPastExamYearValid(2008, 2026)).toBe(true);
    expect(isPastExamYearValid(2026, 2026)).toBe(true);
    expect(isPastExamYearValid(2027, 2026)).toBe(false);
  });
});
