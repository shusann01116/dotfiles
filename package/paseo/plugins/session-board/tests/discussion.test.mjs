import assert from "node:assert/strict";
import test from "node:test";
import { askSchema } from "../shared/board.ts";
import { appendDiscussion } from "../client/discussion.ts";

test("legacy asks and asks with explicit answers remain readable", () => {
  assert.equal(askSchema.parse("自由記述の質問"), "自由記述の質問");
  assert.deepEqual(
    askSchema.parse({
      text: "この案で進めますか？",
      answers: ["はい", "いいえ"],
    }),
    { text: "この案で進めますか？", answers: ["はい", "いいえ"] },
  );
});

test("answer buttons reject blank labels and more than four choices", () => {
  assert.equal(
    askSchema.safeParse({ text: "質問", answers: [" "] }).success,
    false,
  );
  assert.equal(
    askSchema.safeParse({ text: "質問", answers: ["a", "b", "c", "d", "e"] })
      .success,
    false,
  );
});

test("discussion keeps the existing draft and quotes every line of the item", () => {
  const draft = "書きかけの回答  \n";
  const result = appendDiscussion(draft, "自分で決めたこと", "一行目\n二行目");
  assert.ok(result.startsWith(draft));
  assert.ok(result.includes("> 一行目\n> 二行目"));
  assert.ok(result.includes("自分で決めたこと"));
});

test("an empty composer starts directly with the discussion", () => {
  const result = appendDiscussion("", "あなたの判断待ち", "質問");
  assert.ok(!result.startsWith("\n"));
  assert.ok(result.includes("> 質問"));
});
