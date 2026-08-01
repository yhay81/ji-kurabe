# Architecture

Hono JSXが一覧、書体詳細、比較、ガイド、プライバシーをSSRします。6書体のCSS・WOFF2・OFL原文はCloudflare Static Assetsから同一ホスト配信します。ブラウザJSは入力文を`textContent`で反映し、比較候補を`localStorage`へ保存します。

D1は匿名イベント専用です。試し書き本文、保存候補、外部URL、個人識別子は保存しません。scheduled handlerが45日超のイベントを削除します。
