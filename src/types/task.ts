export type Status = "Todo" | "Doing" | "Done";

export type Priority = "Low" | "Medium" | "High";

export type Task = {
  id: number | string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string;
  createAt: string;
};

export type Action =
  | {
      type: "Add_Task";
      payload: Task;
    }
  | {
      type: "Delete_Task";
      payload: string;
    }
  | {
      type: "Update_Task";
      payload: Task;
    }
  | {
      type: "Toggle_Status";
      payload: {
        id: number | string;
        status: Status;
      };
    };
