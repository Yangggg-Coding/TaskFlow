import { describe, expect, it } from "vitest";
import {
  getDueDateCounts,
  getDueDateLabel,
  getDueDateStatus,
  isISODate,
} from "./dates";
import type { BoardTask } from "../types/board";

describe("due dates", () => {
  it("validates calendar dates and identifies due-date ranges", () => {
    expect(isISODate("2026-02-28")).toBe(true);
    expect(isISODate("2026-02-30")).toBe(false);
    expect(getDueDateStatus("2026-12-10", "To do", "2026-12-11")).toBe(
      "overdue",
    );
    expect(getDueDateStatus("2026-12-11", "In progress", "2026-12-11")).toBe(
      "upcoming",
    );
    expect(getDueDateStatus("2026-12-18", "To do", "2026-12-11")).toBe(
      "upcoming",
    );
    expect(getDueDateStatus("2026-12-10", "Done", "2026-12-11")).toBeNull();
    expect(getDueDateLabel("2026-12-12", "2026-12-11")).toBe("Due tomorrow");
  });

  it("counts overdue and upcoming unfinished tasks", () => {
    const tasks: BoardTask[] = [
      {
        id: 1,
        title: "Late",
        detail: "",
        dueDate: "2026-12-10",
        status: "To do",
        priority: "High",
      },
      {
        id: 2,
        title: "Soon",
        detail: "",
        dueDate: "2026-12-15",
        status: "In progress",
        priority: "Medium",
      },
      {
        id: 3,
        title: "Done",
        detail: "",
        dueDate: "2026-12-10",
        status: "Done",
        priority: "Low",
      },
    ];

    expect(getDueDateCounts(tasks, "2026-12-11")).toEqual({
      overdue: 1,
      upcoming: 1,
    });
  });
});
