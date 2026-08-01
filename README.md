# 字くらべ

「つくる文で、見くらべる。」日本語の制作文を、自己配信する6つのOFL書体で並べて比較する公開ツールです。

- Production: https://ji-kurabe.yhay81.com
- Stack: Cloudflare Workers / D1, Hono / Hono JSX, Vite+, TypeScript
- Font source: Google Fonts公式リポジトリからFontsourceパッケージを介して同期

入力した試し書きはブラウザ内だけで反映し、サーバーや外部フォント配信元へ送りません。比較候補も端末の`localStorage`だけへ保存します。利用時は必ず各書体の公式配布元とOFL原文を確認してください。

```powershell
npm install
npm run fonts:sync
npx wrangler d1 migrations apply ji-kurabe --local
npm run dev -- --host 127.0.0.1
```
