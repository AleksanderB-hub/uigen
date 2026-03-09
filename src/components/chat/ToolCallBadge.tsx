"use client";

import { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

function getFilename(path: string | undefined): string {
  if (!path) return "";
  const parts = path.split("/");
  return parts[parts.length - 1];
}

function getLabel(tool: ToolInvocation): string {
  const args = tool.args as Record<string, string> | undefined;

  if (tool.toolName === "str_replace_editor") {
    const filename = getFilename(args?.path);
    switch (args?.command) {
      case "create": return `Creating ${filename}`;
      case "str_replace": return `Editing ${filename}`;
      case "insert": return `Editing ${filename}`;
      case "view": return `Reading ${filename}`;
      default: return `Editing ${filename}`;
    }
  }

  if (tool.toolName === "file_manager") {
    const filename = getFilename(args?.path);
    switch (args?.command) {
      case "rename": return `Renaming ${filename}`;
      case "delete": return `Deleting ${filename}`;
      default: return filename;
    }
  }

  return tool.toolName;
}

function isError(tool: ToolInvocation): boolean {
  if (tool.state !== "result") return false;
  const result = tool.result as unknown;
  if (tool.toolName === "str_replace_editor") {
    return typeof result === "string" && result.startsWith("Error:");
  }
  if (tool.toolName === "file_manager") {
    return typeof result === "object" && result !== null && (result as { success: boolean }).success === false;
  }
  return false;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const label = getLabel(toolInvocation);
  const pending = toolInvocation.state !== "result";
  const error = isError(toolInvocation);

  let icon: React.ReactNode;
  if (pending) {
    icon = <Loader2 data-testid="loader-icon" className="w-3 h-3 animate-spin text-blue-600" />;
  } else if (error) {
    icon = <div className="w-2 h-2 rounded-full bg-red-500" />;
  } else {
    icon = <div className="w-2 h-2 rounded-full bg-emerald-500" />;
  }

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {icon}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
