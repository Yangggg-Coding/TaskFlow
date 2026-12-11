import type { BoardTask, TaskStatus } from "../types/board";

export function getTodayLabel() {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

export function getISODateToday(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isISODate(value: string, allowEmpty = false) {
  if (allowEmpty && value === "") return true;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function getDaysUntilDue(dueDate: string, today = getISODateToday()) {
  if (!isISODate(dueDate) || !isISODate(today)) return null;
  const [dueYear, dueMonth, dueDay] = dueDate.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = today.split("-").map(Number);
  const dueTime = Date.UTC(dueYear, dueMonth - 1, dueDay);
  const todayTime = Date.UTC(todayYear, todayMonth - 1, todayDay);
  return (dueTime - todayTime) / 86_400_000;
}

export function getDueDateStatus(
  dueDate: string,
  status: TaskStatus,
  today = getISODateToday(),
): "overdue" | "upcoming" | null {
  if (!dueDate || status === "Done") return null;
  const daysUntilDue = getDaysUntilDue(dueDate, today);
  if (daysUntilDue === null) return null;
  if (daysUntilDue < 0) return "overdue";
  if (daysUntilDue <= 7) return "upcoming";
  return null;
}

export function getDueDateCounts(
  tasks: BoardTask[],
  today = getISODateToday(),
) {
  return tasks.reduce(
    (counts, task) => {
      const dueDateStatus = getDueDateStatus(task.dueDate, task.status, today);
      if (dueDateStatus === "overdue") counts.overdue += 1;
      if (dueDateStatus === "upcoming") counts.upcoming += 1;
      return counts;
    },
    { overdue: 0, upcoming: 0 },
  );
}

export function getDueDateLabel(dueDate: string, today = getISODateToday()) {
  const daysUntilDue = getDaysUntilDue(dueDate, today);
  if (daysUntilDue === null) return "";
  if (daysUntilDue < 0) return "Overdue";
  if (daysUntilDue === 0) return "Due today";
  if (daysUntilDue === 1) return "Due tomorrow";
  if (daysUntilDue <= 7) return `Due in ${daysUntilDue} days`;

  const [year, month, day] = dueDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: year === Number(today.slice(0, 4)) ? undefined : "numeric",
  }).format(new Date(year, month - 1, day));
}