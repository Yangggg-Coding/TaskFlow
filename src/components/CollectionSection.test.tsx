import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkspacePage } from "./WorkspacePage";
import type { CollectionPage } from "../types/board";

function renderCollectionPage(page: CollectionPage) {
  return (
    <WorkspacePage
      page={page}
      tasks={[]}
      activity={[]}
      notes={[]}
      onAddNote={() => {}}
      onDeleteNote={() => {}}
      sidebarWidth={240}
      onSidebarWidthChange={() => {}}
    />
  );
}

describe("collection persistence", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps each collection isolated when switching pages", async () => {
    const user = userEvent.setup();
    const view = render(renderCollectionPage("Products"));

    await user.type(screen.getByLabelText("product name"), "TaskFlow Pro");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("TaskFlow Pro")).toBeInTheDocument();

    view.rerender(renderCollectionPage("Team"));
    await user.type(screen.getByLabelText("person name"), "Avery");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("Avery")).toBeInTheDocument();

    view.rerender(renderCollectionPage("Products"));
    expect(screen.getByText("TaskFlow Pro")).toBeInTheDocument();
    expect(screen.queryByText("Avery")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("taskflow.products") ?? "[]")).toEqual([
      "TaskFlow Pro",
    ]);
    expect(JSON.parse(localStorage.getItem("taskflow.team") ?? "[]")).toEqual([
      "Avery",
    ]);
  });
});
