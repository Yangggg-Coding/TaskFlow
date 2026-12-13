import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Board } from "./Board";

function renderBoard(page: "Tasks" | "Note" = "Tasks") {
  return render(
    <Board
      page={page}
      sidebarWidth={240}
      onSidebarWidthChange={() => {}}
    />,
  );
}

async function addTask(
  user: ReturnType<typeof userEvent.setup>,
  title: string,
  detail = "",
) {
  await user.click(screen.getByRole("button", { name: "Add task" }));
  await user.type(screen.getByLabelText("Title"), title);
  if (detail) {
    await user.type(screen.getByLabelText(/Description/), detail);
  }
  await user.click(screen.getByRole("button", { name: "Add card" }));
}

describe("task board", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("creates and edits tasks with due dates", async () => {
    const user = userEvent.setup();
    renderBoard();

    await user.click(screen.getByRole("button", { name: "Add task" }));
    await user.type(screen.getByLabelText("Title"), "Write launch plan");
    await user.type(screen.getByLabelText(/Description/), "Outline milestones");
    await user.type(screen.getByLabelText(/Due date/), "2026-12-20");
    await user.click(screen.getByRole("button", { name: "Add card" }));

    expect(screen.getByText("Write launch plan")).toBeInTheDocument();
    expect(
      screen.getByText("Outline milestones"),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Edit Write launch plan" }),
    );
    const titleInput = screen.getByLabelText("Title");
    await user.clear(titleInput);
    await user.type(titleInput, "Finalize launch plan");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.getByText("Finalize launch plan")).toBeInTheDocument();
    expect(screen.getByText("Outline milestones")).toBeInTheDocument();
    expect(
      JSON.parse(localStorage.getItem("taskflow.tasks") ?? "[]")[0].dueDate,
    ).toBe("2026-12-20");
  });

  it("moves tasks and supports status filters and search", async () => {
    const user = userEvent.setup();
    renderBoard();
    await addTask(user, "Pay rent", "housing");
    await addTask(user, "Book trip", "holiday");

    await user.selectOptions(
      screen.getByLabelText("Status for Pay rent"),
      "Done",
    );
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByText("Pay rent")).toBeInTheDocument();
    expect(screen.queryByText("Book trip")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "All" }));
    await user.type(screen.getByPlaceholderText("Search cards"), "holiday");
    expect(screen.getByText("Book trip")).toBeInTheDocument();
    expect(screen.queryByText("Pay rent")).not.toBeInTheDocument();
  });

  it("adds multiple dated notes and deletes one", async () => {
    const user = userEvent.setup();
    renderBoard("Note");

    const noteInput = screen.getByLabelText("Add a new note");
    await user.type(noteInput, "Remember to send the launch email");
    await user.click(screen.getByRole("button", { name: "Add note" }));
    await user.type(noteInput, "Review the project roadmap");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(screen.getByText("Remember to send the launch email")).toBeInTheDocument();
    expect(screen.getByText("Review the project roadmap")).toBeInTheDocument();
    expect(screen.getAllByRole("time")).toHaveLength(2);

    const deleteButtons = screen.getAllByRole("button", { name: "Delete note" });
    await user.click(deleteButtons[0]);
    expect(screen.queryByText("Review the project roadmap")).not.toBeInTheDocument();
  });

  it("requires confirmation before deleting a task", async () => {
    const user = userEvent.setup();
    renderBoard();
    await addTask(user, "Review contract");

    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await user.click(
      screen.getByRole("button", { name: "Delete Review contract" }),
    );
    expect(confirm).toHaveBeenCalledWith(
      'Delete "Review contract"? This cannot be undone.',
    );
    expect(screen.getByText("Review contract")).toBeInTheDocument();

    confirm.mockReturnValue(true);
    await user.click(
      screen.getByRole("button", { name: "Delete Review contract" }),
    );
    expect(screen.queryByText("Review contract")).not.toBeInTheDocument();
  });

  it("migrates valid legacy tasks and rejects malformed stored data", () => {
    localStorage.setItem(
      "taskflow.tasks",
      JSON.stringify([
        {
          id: 1,
          title: "Legacy task",
          detail: "",
          time: "2:30 PM",
          status: "To do",
          priority: "Medium",
        },
      ]),
    );
    const { unmount } = renderBoard();

    expect(screen.getByText("Legacy task")).toBeInTheDocument();
    expect(
      JSON.parse(localStorage.getItem("taskflow.tasks") ?? "[]")[0],
    ).toMatchObject({ dueDate: "" });
    unmount();

    localStorage.setItem("taskflow.tasks", JSON.stringify([{ title: "broken" }]));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderBoard();
    expect(screen.queryByText("broken")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(
      'Invalid data stored for "taskflow.tasks". Using the fallback value.',
    );
  });
});
