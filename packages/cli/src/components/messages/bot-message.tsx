import { EmptyBorder } from "../border";
import { TextAttributes } from "@opentui/core";
import { useTheme } from "../../providers/theme";
import { ClientMessagePart, ClientToolCallPart } from "../../hooks/use-chat";
import { Mode } from "@maxcode/database/enums";

type Props = {
  parts: ClientMessagePart[];
  model: string;
  mode: Mode;
  duration?: string;
  streaming?: boolean;
  interrupted?: boolean;
};

function formatToolName(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

const MAX_ARG_PREVIEW = 80;

function formatToolArgs(tc: ClientToolCallPart): string {
  switch (tc.name) {
    case "readFile":
    case "listDirectory":
      return String(tc.args.path ?? "");
    case "writeFile":
    case "editFile": {
      const path = String(tc.args.path ?? "");
      return path; // never inline file content
    }
    case "bash":
      return String(tc.args.command ?? "");
    case "grep":
      return `"${tc.args.pattern ?? ""}" in ${tc.args.path ?? "."}`;
    case "glob":
      return String(tc.args.pattern ?? "");
    default: {
      const preview = Object.values(tc.args).map(String).join(" ");
      return preview.length > MAX_ARG_PREVIEW
        ? preview.slice(0, MAX_ARG_PREVIEW) + "…"
        : preview;
    }
  }
}

type PartGroup = {
  type: ClientMessagePart["type"];
  parts: ClientMessagePart[];
  key: string;
};

function groupConsecutiveParts(parts: ClientMessagePart[]): PartGroup[] {
  const groups: PartGroup[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    const lastGroup = groups[groups.length - 1];

    if (lastGroup && lastGroup.type === part.type) {
      lastGroup.parts.push(part);
    } else {
      const key =
        part.type === "tool-call"
          ? `group-tc-${part.id}`
          : `group-${part.type}-${i}`;
      groups.push({ type: part.type, parts: [part], key });
    }
  }

  return groups;
}

export function BotMessage({
  parts,
  mode,
  duration,
  streaming = false,
  interrupted = false,
  model,
}: Props) {
  const { colors } = useTheme();

  return (
    <box width="100%" alignItems="center">
      {streaming && parts.length === 0 && (
        <box paddingY={1} width="100%">
          <box
            border={["left"]}
            borderColor={colors.thinkingBorder}
            customBorderChars={{ ...EmptyBorder, vertical: "|" }}
            width="100%"
            paddingX={2}
          >
            <text attributes={TextAttributes.DIM}>
              <em fg={colors.thinking}>Thinking...</em>
            </text>
          </box>
        </box>
      )}

      {groupConsecutiveParts(parts).map((group) => (
        <box key={group.key} paddingY={1} width="100%">
          {group.parts.map((part, i) => {
            if (part.type === "reasoning") {
              return (
                <box
                  key={`reasoning-${i}`}
                  border={["left"]}
                  borderColor={colors.thinkingBorder}
                  customBorderChars={{ ...EmptyBorder, vertical: "|" }}
                  width="100%"
                  paddingX={2}
                >
                  <text attributes={TextAttributes.DIM}>
                    <em fg={colors.thinking}>Thinking:</em> {part.text}
                  </text>
                </box>
              );
            }

            if (part.type === "tool-call") {
              return (
                <box
                  key={part.id}
                  border={["left"]}
                  borderColor={colors.thinkingBorder}
                  customBorderChars={{ ...EmptyBorder, vertical: "|" }}
                  width="100%"
                  paddingX={2}
                >
                  <text attributes={TextAttributes.DIM}>
                    <em fg={colors.info}>{formatToolName(part.name)}:</em>
                    {formatToolArgs(part)}
                    {part.status === "calling" ? " ..." : ""}
                  </text>
                </box>
              );
            }

            if (part.type === "text") {
              return (
                <box key={`text-${i}`} paddingX={3} width="100%">
                  <text>{part.text}</text>
                </box>
              );
            }

            return null;
          })}
        </box>
      ))}

      <box paddingX={3} paddingBottom={1} gap={1} width="100%">
        <box flexDirection="row" gap={2}>
          <text
            fg={
              interrupted
                ? undefined
                : mode === Mode.PLAN
                  ? colors.planMode
                  : colors.primary
            }
            attributes={interrupted ? TextAttributes.DIM : 0}
          >
            ◉
          </text>

          <box flexDirection="row" gap={1}>
            <text>{mode === Mode.PLAN ? "Plan" : "Build"}</text>
            <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
              &gt;
            </text>
            <text attributes={TextAttributes.DIM}>{model}</text>
            {(duration || interrupted) && (
              <>
                <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
                  &gt;
                </text>
                <text attributes={TextAttributes.DIM}>
                  {interrupted ? "interrupted" : duration}
                </text>
              </>
            )}
          </box>
        </box>
      </box>
    </box>
  );
}
