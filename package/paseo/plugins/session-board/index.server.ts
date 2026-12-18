import type { PluginServerContext } from "@getpaseo/plugin/server";
import { defineAgentTool } from "@getpaseo/plugin/server";
import { z } from "zod";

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
    asks: lines("あなたがユーザーに求めていて、まだ答えが出ていない判断。"),
  }),
  async execute(board, { agent, paseo }) {
    await paseo.agents
      .ref(agent.id)
      .setMetadata({
        sessionBoard: { ...board, updatedAt: new Date().toISOString() },
      });
    return { text: "ok" };
  },
});

const instruction =
  "ターンを終える前に、概要・自分で決めたこと・ユーザーの判断待ちのどれかが前回から変わっていたら " +
  "update_session_board を呼んで 3 欄すべてを最新の内容で送ること。";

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
