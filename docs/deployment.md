# Workers Builds の切り替え

以下は新しい接続の設定案です。旧接続の実測値ではありません。切り替えまでは旧リポジトリを配信元にします。

1. 既存 Worker ごとに現在の接続、コマンド、監視パス、ビルド変数名を控えます。新しい Worker は作成しません。
2. 既存 Worker の Builds で `Yusaku01/saku-portfolio` の `main` に接続し、次の値を設定します。接続時に自動ビルドが始まる可能性があるため、切り替え時にのみ操作します。

| Worker / 配信先 | Root directory | Build command | Deploy command |
| --- | --- | --- | --- |
| toukatsu-yumeguri / toukatsu-yumeguri.sakuspace.workers.dev | `sites/toukatsu-yumeguri` | `pnpm run build` | `pnpm exec cf deploy --prebuilt` |
| saku-space / saku-space.com | `sites/my-personal-blog` | `pnpm run build:cloudflare` | `pnpm exec cf deploy --prebuilt` |

3. ビルド環境で `NODE_VERSION=26.14.0`、`PNPM_VERSION=12.29.0` を指定し、インストールが workspace ルートの lockfile を使用することを確認します。自動インストールで解決できない場合は `SKIP_DEPENDENCY_INSTALL=true` とし、各 build command の先頭に `pnpm -C ../.. install --frozen-lockfile && ` を追加します。
4. Build watch paths の include は各 Worker の `sites/toukatsu-yumeguri/*` または `sites/my-personal-blog/*` と、共通の `package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`.node-version`、`mise.toml` を指定します。パスはリポジトリ基準です。
5. 両サイトとも Cloudflare CLI（`cf`）と `@astrojs/cloudflare` を使い、`cloudflare.config.ts` の設定で `.cloudflare/output/v1/` の Worker と Workers Static Assets をデプロイします。東葛の `/csp-report` は `src/pages/csp-report/index.ts`（オンデマンド）で処理し、それ以外は静的アセットとして配信します。東葛は初回デプロイ時に Astro セッション用の KV（`SESSION`）が自動作成されます。既存ルート、ドメイン、D1、Email、Turnstile などの設定は維持し、秘密値を Git に保存しません。切り替え後に各 URL とビルドログを確認し、問題があれば控えた旧接続に戻します。
