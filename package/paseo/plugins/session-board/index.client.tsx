import type {
  PluginAgentPanelProps,
  PluginComposerPillItemProps,
  PluginClientContext,
} from "@getpaseo/plugin/client";
import { useAgent, useWorkspaceLayout } from "@getpaseo/plugin/client";
import { ComposerPill, ScrollView } from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";

type Board = { summary?: string[]; decisions?: string[]; asks?: string[]; updatedAt?: string };

const sections = [
  ["asks", "あなたの判断待ち"],
  ["decisions", "Claude が決めたこと"],
  ["summary", "概要"],
] as const;

function Board({ params, theme }: PluginAgentPanelProps) {
  const board = useAgent(params.agentId, (agent) => agent.metadata.sessionBoard) as Board | null;
  const { foreground, foregroundMuted, surface0 } = theme.colors;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: surface0 }} contentContainerStyle={{ padding: 12, gap: 12 }}>
      <Text style={{ color: foregroundMuted, fontSize: 12 }}>
        {board?.updatedAt ? "更新 " + new Date(board.updatedAt).toLocaleTimeString() : "まだ報告がありません"}
      </Text>
      {sections.map(([key, title]) => (
        <View key={key} style={{ gap: 4 }}>
          <Text style={{ color: foregroundMuted, fontSize: 12, fontWeight: "600" }}>{title}</Text>
          {(board?.[key] ?? []).map((line, i) => (
            <Text key={i} style={{ color: foreground }}>
              ・{line}
            </Text>
          ))}
          {board?.[key]?.length ? null : <Text style={{ color: foregroundMuted }}>なし</Text>}
        </View>
      ))}
    </ScrollView>
  );
}

function OpenBoard({ agentId, workspaceId }: PluginComposerPillItemProps) {
  const layout = useWorkspaceLayout(workspaceId);
  return (
    <ComposerPill
      icon="ListChecks"
      label="セッションボード"
      title="セッションボードを開く"
      onPress={() => {
        layout.open({ panelId: "board", params: { agentId } }, { placement: { type: "beside" } });
      }}
    />
  );
}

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
