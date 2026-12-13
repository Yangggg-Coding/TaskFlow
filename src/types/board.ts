export const TASK_STATUSES = ["To do", "In progress", "Done"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = "Low" | "Medium" | "High";
export type TaskFilter = "All" | TaskStatus;

export type BoardTask = {
  id: number;
  title: string;
  detail: string;
  dueDate: string;
  status: TaskStatus;
  priority: TaskPriority;
};

export type TaskDraft = Omit<BoardTask, "id" | "status">;

export type ActivityEntry = {
  id: number;
  message: string;
  time: string;
};

export type NoteEntry = {
  id: number;
  text: string;
  createdAt: string;
};

export type CollectionPage = "Products" | "Team" | "Clients";
