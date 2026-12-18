import type {
  PluginAgentPanelProps,
  PluginComposerPillItemProps,
  PluginClientContext,
} from "@getpaseo/plugin/client";
import { useAgent, useWorkspaceLayout } from "@getpaseo/plugin/client";
import { ComposerPill, ScrollView } from "@getpaseo/plugin/client/ui";
import React from "react";
import { Text, View } from "react-native";

type Board = {
  summary?: string[];
  decisions?: string[];
  asks?: string[];
  updatedAt?: string;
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
  const { foreground, foregroundMuted, surface0 } = theme.colors;
  const sections = [
    { id: "asks", title: "あなたの判断待ち", lines: board?.asks ?? [] },
    {
      id: "decisions",
      title: "Claude が決めたこと",
      lines: board?.decisions ?? [],
    },
    { id: "summary", title: "概要", lines: board?.summary ?? [] },
  ];
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: surface0 }}
      contentContainerStyle={{ padding: 12, gap: 12 }}
    >
      <Text style={{ color: foregroundMuted, fontSize: 12 }}>
        {board?.updatedAt
          ? "更新 " + new Date(board.updatedAt).toLocaleTimeString()
          : "まだ報告がありません"}
      </Text>
      {sections.map(({ id, title, lines }) => (
        <View key={id} style={{ gap: 4 }}>
          <Text
            style={{ color: foregroundMuted, fontSize: 12, fontWeight: "600" }}
          >
            {title}
          </Text>
          {lines.map((line, i) => (
            <Text key={i} style={{ color: foreground }}>
              {labels.bullet}
              {line}
            </Text>
          ))}
          {lines.length ? null : (
            <Text style={{ color: foregroundMuted }}>{labels.empty}</Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

/** Open this agent's board from the fixed composer controls. */
function OpenBoard({ agentId, workspaceId }: PluginComposerPillItemProps) {
  const layout = useWorkspaceLayout(workspaceId);
  return (
    <ComposerPill
      icon="ListChecks"
      label="セッションボード"
      title="セッションボードを開く"
      onPress={() => {
        layout.open(
          { panelId: "board", params: { agentId } },
          { placement: { type: "beside" } },
        );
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
    locations: ["explorer", "workspace"],
    minWidth: 280,
    Component: Board,
  });
  return () => {
    removePill();
    removePanel();
  };
}
