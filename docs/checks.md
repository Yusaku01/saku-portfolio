# 両サイトの検査

ルートで `pnpm run lint`、`pnpm run format:check`、`pnpm run typecheck`、`pnpm run lint:deps`、`pnpm test`、`pnpm build` を実行すると両サイトが対象になります。各サイトでも同じコマンドを使えます。整形を適用するときは対象サイトで `pnpm run format` を実行します。

## 共通設定

- oxlint はルートの `.oxlintrc.json` を基準にし、警告も失敗とします。oxfmt は親ディレクトリの `.oxfmtrc.json` を使います。`astro: true` でテンプレートも整形します。除外パスは設定ファイルからの相対指定です。ブログの記事・プロフィール・スキル・環境メモ・SQL は従来どおり整形対象外です。
- 型検査は `astro sync` で型を生成し、`tsc --noEmit --runExternalCode` で `.astro` も検査します。ブログで使っていた TypeScript 7.1.1-rc に統一しました。`astro check` の代わりに、`tsconfig.base.json` から解決する `@astrojs/ts-content-mapper` をルートに置きます。Astro の strict 設定は各サイトの Astro から読み、ブログの `@/*` と東葛の Vitest グローバル型だけを個別に指定します。
- Knip は `knip.json` でワークスペースを分け、未使用ファイル・エクスポート・型を警告として表示します。東葛の wrangler は配信コマンドから使用するため、未使用依存の判定から除外します。

## サイト固有の検査

- 東葛は従来の未使用変数・式、代入、オプショナルチェーンの検査を `.oxlintrc.json` に追加しています。oxlint はフロントマターと script を検査しますが、スクリプトのないテンプレートでは JS の構文木を前提にしたルールに頼れません。`eslint-plugin-astro` の推奨ルールと `src/pages` の `index.astro` 制約は ESLint に残し、通常の JS でも未定義変数・旧式の8進数・引数名の重複を補います。typescript-eslint 8.75.0 は TS7 で起動できないため、Astro 内の TypeScript は Babel で解析します。`pnpm check` は `typecheck` の別名で、ビルド時にも型検査を実行します。
- ブログには東葛のテンプレート検査を追加していません。記事用の textlint と、Node.js のテストランナーを使う既存テストはブログのみで実行します。
