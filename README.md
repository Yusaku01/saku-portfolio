# saku-portfolio

独立して配信する 2 つの Astro サイトの pnpm workspace です。

- [東葛湯めぐりマップ](sites/toukatsu-yumeguri/README.md) — 静的サイトと Worker。施設の追加は [貢献ガイド](sites/toukatsu-yumeguri/CONTRIBUTING.md) を参照してください。
- [個人ブログ](sites/my-personal-blog/README.md) — MDX、OGP 生成、問い合わせフォームを含むサイト。

```sh
mise install
pnpm install --frozen-lockfile
pnpm --filter toukatsu-yumeguri run dev
pnpm --filter my-personal-blog run dev
```

開発サーバーは対象を選んで起動します。ルートの `pnpm run lint`、`pnpm run format:check`、`pnpm test`、`pnpm build` は両サイトを検査・ビルドします。`hk check --all` はサイトごとの整形と lint を実行します。

Astro、sitemap、Vitest は catalog で共有します。TypeScript は各サイトの互換性に合わせて個別に固定し、東葛の独自 ESLint ルールとブログの Oxc 設定は分けています。[配信手順](docs/deployment.md) を参照してください。
