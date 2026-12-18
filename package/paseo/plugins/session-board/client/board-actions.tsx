import type { PluginTheme } from "@getpaseo/plugin";
import { useComposers, usePaseo } from "@getpaseo/plugin/client";
import { Icon, useToast } from "@getpaseo/plugin/client/ui";
import React, { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { appendDiscussion, quoteBoardItem } from "./discussion";

type Props = {
  agentId: string;
  section: string;
  text: string;
  answers?: string[];
  theme: PluginTheme;
};

/** Keep each action beside its item with the same size and alignment. */
function ActionButton({
  label,
  hint,
  icon,
  disabled,
  onPress,
  theme,
}: {
  label: string;
  hint: string;
  icon?: string;
  disabled: boolean;
  onPress: () => void;
  theme: PluginTheme;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        minHeight: 32,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: pressed
          ? theme.colors.surface2
          : theme.colors.surface0,
        opacity: disabled ? 0.5 : 1,
      })}
    >
      {icon ? (
        <Icon name={icon} size={14} color={theme.colors.foregroundMuted} />
      ) : null}
      <Text
        style={{ color: theme.colors.foreground, fontSize: 12, lineHeight: 18 }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** Send explicit answers, or prepare a discussion in this board's own agent. */
export function BoardActions({
  agentId,
  section,
  text,
  answers = [],
  theme,
}: Props) {
  const paseo = usePaseo();
  const [composer] = useComposers({ agentId });
  const toast = useToast();
  const inFlight = useRef(false);
  const answered = useRef(false);
  const [busy, setBusy] = useState(false);
  const [sentAnswer, setSentAnswer] = useState<string | null>(null);

  /** Preserve the draft and leave final wording and submission to the user. */
  async function discuss() {
    if (inFlight.current || !composer) return;
    inFlight.current = true;
    setBusy(true);
    let inserted = false;
    try {
      const prompt = appendDiscussion(composer.prompt, section, text);
      composer.setPrompt(prompt);
      inserted = true;
      await composer.focus({
        selection: { start: prompt.length, end: prompt.length },
      });
    } catch {
      toast.error(
        inserted
          ? "文面は入力欄に追加済みです。対象のチャットを開いてください。"
          : "入力欄に追加できませんでした。もう一度お試しください。",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  /** Queue a single answer without clearing drafts or interrupting a running turn. */
  async function respond(answer: string) {
    if (inFlight.current || answered.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await paseo.agents
        .ref(agentId)
        .send(`${quoteBoardItem(section, text)}\n\n回答: ${answer}`, {
          activeTurnBehavior: "queue",
        });
      answered.current = true;
      setSentAnswer(answer);
    } catch {
      toast.error("回答を送信できませんでした。もう一度お試しください。");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {Array.from(new Set(answers)).map((answer) => (
          <ActionButton
            key={answer}
            label={answer}
            hint="この回答をセッションへ送信します"
            disabled={busy || sentAnswer !== null}
            onPress={() => void respond(answer)}
            theme={theme}
          />
        ))}
        <ActionButton
          label="議論する"
          hint="項目を引用した文を入力欄に追加します。加筆してから送信できます"
          icon="MessageCircle"
          disabled={busy || !composer}
          onPress={() => void discuss()}
          theme={theme}
        />
      </View>
      {sentAnswer !== null ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: theme.colors.foregroundMuted, fontSize: 12 }}
        >
          {`送信済み: ${sentAnswer}（実行中なら次のターンで反映）`}
        </Text>
      ) : null}
    </View>
  );
}
