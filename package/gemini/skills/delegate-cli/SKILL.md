---
name: delegate-cli
description: >-
  Delegate scoped implementation, refactoring, or code review tasks from Antigravity
  to official Claude Code (`claude`) or Codex (`codex`) CLIs (or Paseo agents) using
  each tool's own subscription login and session. Use when a task benefits from
  handing off a self-contained unit of work rather than doing everything in the parent session.
---

# Delegate CLI

Antigravity を親ハーネスとして、まとまった作業単位を `claude`（Claude Code CLI）または `codex`（Codex CLI）に委譲する手順。

## 1. 委譲方式の選択

- **ワンショットの実装・レビュー・調査**: シェルから直接 CLI を非対話実行する（軽量・高速）
- **進捗を Paseo UI で見たい / 並列実行・追加指示したい**: Paseo MCP の `create_agent` を使う（プロファイルが設定されていれば `list_profiles` を参照）

## 2. 渡すプロンプトの必須項目

会話履歴の全文は渡さない。以下の 4 点を簡潔に構造化して渡す。

```markdown
## 目的
（何を達成するか 1〜3 文）

## 対象ファイル・範囲
- `path/to/file.ts`
- （触ってよい範囲・触らない範囲）

## 制約
- （既存の設計方針、使わないライブラリ、スタイル規約など）

## 完了条件・検証
- （実行すべきテスト／型チェック／lint と、期待する出力形式）
```

## 3. CLI 呼び出し例

### Claude Code CLI（実装・リファクタリング・調査）

読み取り専用で調査・レビューだけ頼む場合:

```zsh
claude -p "<プロンプト>" --permission-mode plan
```

編集を伴う実装を頼む場合（ワークツリーがクリーンな状態で実行する）:

```zsh
claude -p "<プロンプト>" --permission-mode acceptEdits
```

### Codex CLI（レビュー・設計検証・実装）

現在のリポジトリ差分をレビューする場合:

```zsh
codex exec review --uncommitted
```

プロンプトを指定して非対話実行する場合:

```zsh
codex exec "<プロンプト>"
```

長いプロンプトはヒアドキュメントで標準入力から渡す:

```zsh
codex exec - <<'EOF'
...
EOF
```

## 4. 委譲後の確認手順

1. `git status --short` と `git diff` で変更範囲が意図どおりか確認する。
2. 必要なテスト・ビルド・lint を親側でも確認する（子エージェントの自己申告だけを鵜呑みにしない）。
3. 結果を要約し、残課題や判断事項があればユーザーへ報告する。
