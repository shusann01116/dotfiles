<!-- This standalone plugin overview has no prescribed repository heading list. -->
<!-- markdownlint-disable MD043 -->

# Session board

チャットが流れても、このセッションの現在地が見えるようにするエージェント単位のペイン。
概要、Claude が自分で決めたこと、あなたの判断待ちの 3 欄を出す。
入力欄の上にある「セッションボード」ボタンから、チャットの横にペインを開く。

エージェントに `update_session_board` ツールと、ターンの終わりにそれを呼ぶ指示を足す。
内容はエージェントの metadata（`sessionBoard` キー）に保存され、ペインはそれを表示するだけ。
エージェントが呼ばなかったターンは更新されないので、最終更新時刻を先頭に出す。
