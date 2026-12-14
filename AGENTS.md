# saku-portfolio

- 作業前に `git status --short --branch` と対象サイトの指針を確認する。
- [東葛湯めぐり](sites/toukatsu-yumeguri/AGENTS.md) と [ブログ](sites/my-personal-blog/AGENTS.md) の規約はそれぞれのサイト内に適用する。
- mise と pnpm はルートで管理する。共有依存は `pnpm-workspace.yaml` の catalog に完全一致で指定し、ルートの lockfile だけを更新する。リリース待機を迂回しない。
- サイト固有の検証は各ディレクトリで実行する。共通設定の変更では両サイトを検証し、`hk check --all` を実行する。
- コミットは目的ごとに短い英語の Conventional Commits とする。共著者表記や AI 署名を付けない。push・公開・デプロイは依頼された範囲に限る。
