import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeTool(
  toolName: string,
  args: Record<string, string>,
  state: "call" | "result" = "call",
  result?: unknown
): ToolInvocation {
  if (state === "result") {
    return { toolCallId: "1", toolName, args, state, result } as ToolInvocation;
  }
  return { toolCallId: "1", toolName, args, state } as ToolInvocation;
}

test("str_replace_editor create → Creating App.tsx", () => {
  render(<ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "create", path: "/src/App.tsx" })} />);
  expect(screen.getByText("Creating App.tsx")).toBeDefined();
});

test("str_replace_editor str_replace → Editing utils.ts", () => {
  render(<ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "str_replace", path: "/src/utils.ts" })} />);
  expect(screen.getByText("Editing utils.ts")).toBeDefined();
});

test("str_replace_editor insert → Editing utils.ts", () => {
  render(<ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "insert", path: "/src/utils.ts" })} />);
  expect(screen.getByText("Editing utils.ts")).toBeDefined();
});

test("str_replace_editor view → Reading config.ts", () => {
  render(<ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "view", path: "/src/config.ts" })} />);
  expect(screen.getByText("Reading config.ts")).toBeDefined();
});

test("file_manager rename → Renaming old.tsx", () => {
  render(<ToolCallBadge toolInvocation={makeTool("file_manager", { command: "rename", path: "/src/old.tsx" })} />);
  expect(screen.getByText("Renaming old.tsx")).toBeDefined();
});

test("file_manager delete → Deleting old.tsx", () => {
  render(<ToolCallBadge toolInvocation={makeTool("file_manager", { command: "delete", path: "/src/old.tsx" })} />);
  expect(screen.getByText("Deleting old.tsx")).toBeDefined();
});

test("pending state renders Loader2", () => {
  render(<ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "create", path: "/App.tsx" }, "call")} />);
  expect(screen.getByTestId("loader-icon")).toBeDefined();
});

test("result success state renders green dot", () => {
  const { container } = render(
    <ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "create", path: "/App.tsx" }, "result", "OK")} />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("result error state for str_replace_editor → red dot", () => {
  const { container } = render(
    <ToolCallBadge toolInvocation={makeTool("str_replace_editor", { command: "create", path: "/App.tsx" }, "result", "Error: file not found")} />
  );
  expect(container.querySelector(".bg-red-500")).not.toBeNull();
});

test("result error state for file_manager success=false → red dot", () => {
  const { container } = render(
    <ToolCallBadge toolInvocation={makeTool("file_manager", { command: "delete", path: "/old.tsx" }, "result", { success: false })} />
  );
  expect(container.querySelector(".bg-red-500")).not.toBeNull();
});

test("unknown tool falls back to toolName", () => {
  render(<ToolCallBadge toolInvocation={makeTool("unknown_tool", {}, "call")} />);
  expect(screen.getByText("unknown_tool")).toBeDefined();
});
