import type { PluginServerContext } from "@getpaseo/plugin/server";
import { defineAgentTool } from "@getpaseo/plugin/server";
import { z } from "zod";
import { askSchema } from "./shared/board";

const lines = (what: string) =>
  z
    .array(z.string())
    .max(5)
    .describe(what + " 1 件 1 行、最大 5 件。");

const updateBoard = defineAgentTool({
  name: "update_session_board",
  title: "Update session board",
  description:
    "ユーザーが横のペインで見るセッションの現在地を丸ごと置き換える。変化がなければ呼ばなくてよい。",
  input: z.object({
    summary: lines("いま何をしていて、どの段階か。"),
    decisions: lines(
      "あなたが自分で決めたことのうち、ユーザーが決めたほうがよさそうなものだけ。",
    ),
    asks: z
      .array(askSchema)
      .max(5)
      .describe(
        "未回答の判断。文字列、または { text, answers }。はい／いいえ等で答えられる項目だけ answers に最大4個の短い回答を付ける。自由記述の項目には付けない。",
      ),
  }),
  async execute(board, { agent, paseo }) {
    await paseo.agents.ref(agent.id).setMetadata({
      sessionBoard: { ...board, updatedAt: new Date().toISOString() },
    });
    return { text: "ok" };
  },
});

const instruction =
  "ターンを終える前に、概要・自分で決めたこと・ユーザーの判断待ちのどれかが前回から変わっていたら " +
  "update_session_board を呼んで 3 欄すべてを最新の内容で送ること。" +
  "判断待ちは、回答候補が明確な場合だけ { text, answers: [候補] } で報告する。" +
  "候補は最大4個で、ボタンを押すとユーザーの回答として送信される。" +
  "自由記述が必要なら文字列で報告する。回答済みの判断は次の更新で除く。";

/** Attach board reporting to interactive agents that support tools. */
export default function contribute(server: PluginServerContext) {
  return server.addHook("agent.open.before", async ({ request }) => {
    if (
      request.purpose === "history" ||
      request.background ||
      !request.capabilities.tools
    )
      return;
    return {
      ...request,
      tools: [...request.tools, updateBoard],
      appendSystemPrompt: request.capabilities.appendSystemPrompt
        ? [...(request.appendSystemPrompt ?? []), instruction]
        : request.appendSystemPrompt,
    };
  });
}
