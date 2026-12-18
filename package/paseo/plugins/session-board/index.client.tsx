import type {
  PluginAgentPanelProps,
  PluginComposerPillItemProps,
  PluginClientContext,
} from "@getpaseo/plugin/client";
import { useAgent, useWorkspaceLayout } from "@getpaseo/plugin/client";
import { ComposerPill, ScrollView } from "@getpaseo/plugin/client/ui";
import React from "react";
import { Text, View } from "react-native";
import { BoardActions } from "./client/board-actions";
import type { BoardAsk } from "./shared/board";

type Board = {
  summary?: string[];
  decisions?: string[];
  asks?: BoardAsk[];
};

const labels = {
  empty: "なし",
  bullet: "・",
};

/** Display the latest report for the panel's agent. */
function Board({ params, theme }: PluginAgentPanelProps) {
  const board = useAgent(
    params.agentId,
    (agent) => agent.metadata.sessionBoard,
  ) as Board | null;
  const {
    foreground,
    foregroundMuted,
    surface0,
    surface1,
    border,
    accent,
    accentForeground,
  } = theme.colors;
  const sections = [
    { id: "asks", title: "あなたの判断待ち", lines: board?.asks ?? [] },
    {
      id: "decisions",
      title: "自分で決めたこと",
      lines: board?.decisions ?? [],
    },
    { id: "summary", title: "概要", lines: board?.summary ?? [] },
  ];
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: surface0 }}
      contentContainerStyle={{ padding: 12, gap: 16 }}
    >
      {sections.map(({ id, title, lines }) => {
        const needsAnswer = id === "asks" && lines.length > 0;
        return (
          <View
            key={id}
            style={{
              backgroundColor: surface1,
              borderColor: needsAnswer ? accent : border,
              borderWidth: 1,
              borderRadius: 12,
              padding: 14,
              gap: 12,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text
                accessibilityRole="header"
                style={{
                  flex: 1,
                  color: foreground,
                  fontSize: 14,
                  lineHeight: 20,
                  fontWeight: "600",
                }}
              >
                {title}
              </Text>
              <View
                style={{
                  minWidth: 26,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  alignItems: "center",
                  borderRadius: 6,
                  backgroundColor: needsAnswer ? accent : surface0,
                }}
              >
                <Text
                  accessibilityLabel={`${lines.length} 件`}
                  style={{
                    color: needsAnswer ? accentForeground : foregroundMuted,
                    fontSize: 12,
                    lineHeight: 18,
                    fontWeight: "600",
                  }}
                >
                  {lines.length}
                </Text>
              </View>
            </View>
            <View style={{ gap: id === "summary" ? 8 : 16 }}>
              {lines.map((line, i) => {
                const item = typeof line === "string" ? { text: line } : line;
                return (
                  <View key={`${id}:${i}:${item.text}`} style={{ gap: 8 }}>
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      <Text
                        style={{
                          color: foregroundMuted,
                          fontSize: 13,
                          lineHeight: 21,
                        }}
                      >
                        {labels.bullet}
                      </Text>
                      <Text
                        style={{
                          flex: 1,
                          color: foreground,
                          fontSize: 13,
                          lineHeight: 21,
                        }}
                      >
                        {item.text}
                      </Text>
                    </View>
                    {id !== "summary" ? (
                      <View style={{ paddingLeft: 19 }}>
                        <BoardActions
                          agentId={params.agentId}
                          section={title}
                          text={item.text}
                          answers={id === "asks" ? item.answers : undefined}
                          theme={theme}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              })}
              {lines.length ? null : (
                <Text
                  style={{
                    color: foregroundMuted,
                    fontSize: 13,
                    lineHeight: 21,
                  }}
                >
                  {labels.empty}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

/** Reveal this agent's board in the Explorer beside Files and Changes. */
function OpenBoard({ agentId, workspaceId }: PluginComposerPillItemProps) {
  const layout = useWorkspaceLayout(workspaceId);
  return (
    <ComposerPill
      icon="ListChecks"
      label="セッションボード"
      title="セッションボードを開く"
      onPress={() => {
        const { tabId } = layout.open(
          { panelId: "board", params: { agentId } },
          { placement: { type: "explorer" } },
        );
        // Reused tabs retain their old pane until explicitly moved.
        layout.move(tabId, { type: "explorer" });
        layout.explorer.show();
        layout.focus(tabId);
      }}
    />
  );
}

/** Register the board panel and its composer button. */
export default function contribute(client: PluginClientContext) {
  const removePill = client.addComposerPillItem({
    id: "open-board",
    title: "セッションボード",
    Component: OpenBoard,
  });
  const removePanel = client.addAgentPanel({
    id: "board",
    title: "Session board",
    icon: "ListChecks",
    locations: ["explorer"],
    minWidth: 280,
    Component: Board,
  });
  return () => {
    removePill();
    removePanel();
  };
}
