/** @jsxImportSource hono/jsx */
import { Hono } from "hono";
import type { Context } from "hono";
import type { Child } from "hono/jsx";
import { requestId } from "hono/request-id";

export type Bindings = { ASSETS: Fetcher; DB: D1Database };
type Variables = { requestId: string };
type AppContext = Context<{ Bindings: Bindings; Variables: Variables }>;
type FontKind = "decorative" | "display" | "gothic" | "handwritten" | "mincho" | "universal";
type FontUse = "body" | "cover" | "thumbnail" | "ui" | "web-heading";
type FontRecord = {
  checkedAt: string;
  cssClass: string;
  family: string;
  kind: FontKind;
  kindLabel: string;
  licensePath: string;
  licenseUrl: string;
  note: string;
  roles: string[];
  slug: string;
  sourceUrl: string;
  uses: FontUse[];
  weight: string;
};

export const canonicalOrigin = "https://ji-kurabe.yhay81.com";
export const eventNames = new Set([
  "visited",
  "sample_changed",
  "filtered",
  "font_opened",
  "font_saved",
  "compared",
  "source_opened",
  "returned",
]);
export const fonts: readonly FontRecord[] = [
  {
    checkedAt: "2026-08-01",
    cssClass: "font-noto-sans-jp",
    family: "Noto Sans JP",
    kind: "gothic",
    kindLabel: "角ゴシック",
    licensePath: "/fonts/noto-sans-jp/OFL.txt",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/notosansjp/OFL.txt",
    note: "字面が安定し、Web本文からUIまで幅広く比べやすい基準書体。",
    roles: ["Web本文", "UI", "説明資料"],
    slug: "noto-sans-jp",
    sourceUrl: "https://fonts.google.com/specimen/Noto+Sans+JP",
    uses: ["body", "ui", "web-heading"],
    weight: "100–900",
  },
  {
    checkedAt: "2026-08-01",
    cssClass: "font-noto-serif-jp",
    family: "Noto Serif JP",
    kind: "mincho",
    kindLabel: "明朝",
    licensePath: "/fonts/noto-serif-jp/OFL.txt",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/notoserifjp/OFL.txt",
    note: "長い文章の落ち着きと、見出しの端正さを同じ文で確認できる。",
    roles: ["読み物", "Web見出し", "冊子"],
    slug: "noto-serif-jp",
    sourceUrl: "https://fonts.google.com/specimen/Noto+Serif+JP",
    uses: ["body", "cover", "web-heading"],
    weight: "200–900",
  },
  {
    checkedAt: "2026-08-01",
    cssClass: "font-biz-udpgothic",
    family: "BIZ UDPGothic",
    kind: "universal",
    kindLabel: "UDゴシック",
    licensePath: "/fonts/biz-udpgothic/OFL.txt",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/bizudpgothic/OFL.txt",
    note: "文字の判別性を重視した資料や案内で、読みやすさを確かめやすい。",
    roles: ["案内", "教材", "UI"],
    slug: "biz-udpgothic",
    sourceUrl: "https://fonts.google.com/specimen/BIZ+UDPGothic",
    uses: ["body", "ui"],
    weight: "400",
  },
  {
    checkedAt: "2026-08-01",
    cssClass: "font-dela-gothic-one",
    family: "Dela Gothic One",
    kind: "display",
    kindLabel: "ディスプレイ",
    licensePath: "/fonts/dela-gothic-one/OFL.txt",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/delagothicone/OFL.txt",
    note: "短い言葉を強く見せたいサムネイルや見出し向けの太い骨格。",
    roles: ["動画サムネ", "Web見出し", "ポスター"],
    slug: "dela-gothic-one",
    sourceUrl: "https://fonts.google.com/specimen/Dela+Gothic+One",
    uses: ["thumbnail", "web-heading"],
    weight: "400",
  },
  {
    checkedAt: "2026-08-01",
    cssClass: "font-zen-kurenaido",
    family: "Zen Kurenaido",
    kind: "handwritten",
    kindLabel: "手書き",
    licensePath: "/fonts/zen-kurenaido/OFL.txt",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/zenkurenaido/OFL.txt",
    note: "細い手書きの揺らぎが、短い手紙や余白のある表紙に合うかを見る。",
    roles: ["手紙", "表紙", "見出し"],
    slug: "zen-kurenaido",
    sourceUrl: "https://fonts.google.com/specimen/Zen+Kurenaido",
    uses: ["cover", "web-heading"],
    weight: "400",
  },
  {
    checkedAt: "2026-08-01",
    cssClass: "font-kaisei-decol",
    family: "Kaisei Decol",
    kind: "decorative",
    kindLabel: "装飾明朝",
    licensePath: "/fonts/kaisei-decol/OFL.txt",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/kaiseidecol/OFL.txt",
    note: "明朝の品を残しつつ、表紙やタイトルに個性を添える中太の見本。",
    roles: ["同人誌表紙", "タイトル", "カード"],
    slug: "kaisei-decol",
    sourceUrl: "https://fonts.google.com/specimen/Kaisei+Decol",
    uses: ["cover", "thumbnail", "web-heading"],
    weight: "500",
  },
];

const defaultSample = "雨上がり、駅前の小さな本屋へ。ABC 0123";
const sessionPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const slugPattern = /^[a-z0-9-]{1,40}$/;
const kinds = new Set(fonts.map((font) => font.kind));
const uses = new Set(fonts.flatMap((font) => font.uses));
const kindOptions: [FontKind, string][] = [
  ["gothic", "角ゴシック"],
  ["mincho", "明朝"],
  ["universal", "UD"],
  ["display", "ディスプレイ"],
  ["handwritten", "手書き"],
  ["decorative", "装飾"],
];
const useOptions: [FontUse, string][] = [
  ["body", "本文"],
  ["ui", "UI・案内"],
  ["web-heading", "Web見出し"],
  ["thumbnail", "動画サムネ"],
  ["cover", "表紙"],
];

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();
const clean = (value: string | undefined, max: number) => (value ?? "").trim().slice(0, max);
const fontBySlug = (slug: string) => fonts.find((font) => font.slug === slug);
const isQa = (c: AppContext) => c.req.header("x-ji-kurabe-qa") === "1";
const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};
const jstDay = () => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);

const Layout = ({
  canonical,
  children,
  description,
  noindex = false,
  qa = false,
  title,
}: {
  canonical: string;
  children: Child;
  description: string;
  noindex?: boolean;
  qa?: boolean;
  title: string;
}) => (
  <html data-qa={qa ? "1" : "0"} lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta content="width=device-width,initial-scale=1" name="viewport" />
      <title>{title}</title>
      <meta content={description} name="description" />
      {noindex ? <meta content="noindex,nofollow" name="robots" /> : null}
      <meta content="#24364b" name="theme-color" />
      <meta content="website" property="og:type" />
      <meta content="字くらべ" property="og:site_name" />
      <meta content={title} property="og:title" />
      <meta content={description} property="og:description" />
      <meta content={`${canonicalOrigin}/og.png`} property="og:image" />
      <meta content={`${canonicalOrigin}${canonical}`} property="og:url" />
      <meta content="summary_large_image" name="twitter:card" />
      <link href={`${canonicalOrigin}${canonical}`} rel="canonical" />
      <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      <link href="/manifest.webmanifest" rel="manifest" />
      {fonts.map((font) => (
        <link href={`/fonts/${font.slug}/font.css`} rel="stylesheet" />
      ))}
      <link href="/styles.css?v=20260801" rel="stylesheet" />
      <script src="/common.js?v=20260801" type="module"></script>
    </head>
    <body>
      <a class="skip-link" href="#main">
        本文へ移動
      </a>
      <header class="site-header">
        <a class="brand" href="/">
          <span aria-hidden="true" class="brand-mark">
            <i></i>
            <i></i>
          </span>
          字くらべ
        </a>
        <nav aria-label="主要" class="site-nav">
          <a href="/">見本棚</a>
          <a href="/compare">比較</a>
          <a href="/guide">使い方</a>
          <a href="/privacy">データ</a>
        </nav>
      </header>
      {children}
      <footer class="site-footer">
        <span>6書体を同一ホストから配信</span>
        <span>各書体 OFL-1.1・利用前に原文確認</span>
      </footer>
    </body>
  </html>
);

const Composer = () => (
  <div class="composer">
    <label for="sample-input">見くらべたい文</label>
    <input
      data-fallback={defaultSample}
      id="sample-input"
      maxlength={80}
      placeholder={defaultSample}
      type="text"
    />
    <small>入力文はこの端末の表示だけに使い、外部へ送りません。</small>
  </div>
);

const SpecimenCard = ({ font }: { font: FontRecord }) => (
  <article class="specimen-card" data-tool={font.slug}>
    <div class="specimen-meta">
      <h3>{font.family}</h3>
      <span class="kind-tab">{font.kindLabel}</span>
    </div>
    <div class={`proof-strip ${font.cssClass}`} data-sample>
      {defaultSample}
    </div>
    <div class="specimen-notes">
      <div class="role-tags">
        {font.roles.map((role) => (
          <span>{role}</span>
        ))}
      </div>
      <p>{font.note}</p>
    </div>
    <div class="specimen-actions">
      <a class="button" data-event="font_opened" data-font={font.slug} href={`/fonts/${font.slug}`}>
        詳細を見る
      </a>
      <button aria-pressed="false" data-compare-toggle data-font={font.slug} type="button">
        比較へ入れる
      </button>
    </div>
  </article>
);

const SecurityHeaders = async (c: AppContext, next: () => Promise<void>) => {
  await next();
  c.header(
    "Content-Security-Policy",
    "default-src 'self'; base-uri 'none'; connect-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; img-src 'self' data:; object-src 'none'; script-src 'self'; style-src 'self'; upgrade-insecure-requests",
  );
  c.header("Cross-Origin-Opener-Policy", "same-origin");
  c.header("Cross-Origin-Resource-Policy", "same-origin");
  c.header("Permissions-Policy", "camera=(), geolocation=(), microphone=(), payment=(), usb=()");
  c.header("Referrer-Policy", "no-referrer");
  c.header("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
};

app.use("*", requestId());
app.use("*", SecurityHeaders);

app.get("/", (c) => {
  const rawKind = clean(c.req.query("kind"), 20);
  const rawUse = clean(c.req.query("use"), 20);
  const kind = kinds.has(rawKind as FontKind) ? (rawKind as FontKind) : "";
  const use = uses.has(rawUse as FontUse) ? (rawUse as FontUse) : "";
  const visible = fonts.filter(
    (font) => (!kind || font.kind === kind) && (!use || font.uses.includes(use)),
  );
  return c.html(
    <Layout
      canonical="/"
      description="日本語の制作文を、自己配信する6つのOFL書体で並べて比較できます。入力文は外部へ送りません。"
      qa={isQa(c)}
      title="字くらべ｜つくる文で、見くらべる。"
    >
      <main id="main">
        <section class="bench-intro">
          <div>
            <span class="nameplate">TYPE PROOF DESK</span>
            <p class="eyebrow">SIX OPEN-LICENSED FONTS</p>
            <h1>つくる文で、見くらべる。</h1>
            <p class="lead">
              Web、動画、表紙、読み物。実際に使う一文を六つの見本札へ通し、字の幅と空気を同じ机で比べられます。
            </p>
          </div>
          <Composer />
        </section>
        <form class="filter-rail" data-filter-form method="get">
          <label>
            骨格
            <select name="kind">
              <option value="">すべて</option>
              {kindOptions.map(([value, label]) => (
                <option selected={kind === value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            使いどころ
            <select name="use">
              <option value="">すべて</option>
              {useOptions.map(([value, label]) => (
                <option selected={use === value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <a class="button" href="/">
            戻す
          </a>
        </form>
        <div class="rack-heading">
          <h2>見本棚</h2>
          <p>
            {visible.length} / {fonts.length} 書体
          </p>
        </div>
        {visible.length ? (
          <section aria-label="書体見本" class="specimen-rack">
            {visible.map((font) => (
              <SpecimenCard font={font} />
            ))}
          </section>
        ) : (
          <section class="empty-state">
            <p>この組み合わせの見本札はありません。</p>
            <a class="button" href="/">
              すべて戻す
            </a>
          </section>
        )}
        <div class="comparison-dock">
          <span>二〜四枚を比較トレーへ</span>
          <a aria-disabled="true" class="button" href="/compare" id="compare-link">
            比較トレーは空です
          </a>
        </div>
        <script src="/specimens.js?v=20260801" type="module"></script>
      </main>
    </Layout>,
  );
});

app.get("/fonts/:slug", (c) => {
  const font = fontBySlug(c.req.param("slug"));
  if (!font) return c.notFound();
  return c.html(
    <Layout
      canonical={`/fonts/${font.slug}`}
      description={`${font.family}を実際の日本語文で試し、用途、重み、OFL原文、公式配布元を確認できます。`}
      qa={isQa(c)}
      title={`${font.family}を試す｜字くらべ`}
    >
      <main id="main">
        <p class="eyebrow">SPECIMEN SLIP</p>
        <h1>{font.family}</h1>
        <div class="detail-grid">
          <section class="proof-sheet">
            <Composer />
            <div class={`proof-strip ${font.cssClass}`} data-sample>
              {defaultSample}
            </div>
            <p class={`alphabet-line ${font.cssClass}`}>
              あいうえお カキクケコ 日本語の文章。ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789
            </p>
            <p>{font.note}</p>
            <button aria-pressed="false" data-compare-toggle data-font={font.slug} type="button">
              比較へ入れる
            </button>
          </section>
          <aside class="license-drawer">
            <div class="license-seal">
              OFL
              <br />
              1.1
            </div>
            <h2>確認札</h2>
            <dl class="fact-list">
              <div>
                <dt>分類</dt>
                <dd>{font.kindLabel}</dd>
              </div>
              <div>
                <dt>この見本の重み</dt>
                <dd>{font.weight}</dd>
              </div>
              <div>
                <dt>確認日</dt>
                <dd>{font.checkedAt}</dd>
              </div>
              <div>
                <dt>配信</dt>
                <dd>字くらべと同じホスト</dd>
              </div>
            </dl>
            <p class="notice">制作物への利用前に、必ず公式配布元とOFL原文を確認してください。</p>
            <div class="source-links">
              <a
                class="button primary"
                data-event="source_opened"
                data-font={font.slug}
                href={font.sourceUrl}
                rel="external nofollow"
                target="_blank"
              >
                Google Fontsで確認
              </a>
              <a
                class="button"
                data-event="source_opened"
                data-font={font.slug}
                href={font.licenseUrl}
                rel="external nofollow"
                target="_blank"
              >
                公式OFL原文
              </a>
              <a class="button" href={font.licensePath}>
                同梱ライセンス
              </a>
            </div>
          </aside>
        </div>
        <div class="comparison-dock">
          <span>比較候補はこの端末だけに保存</span>
          <a aria-disabled="true" class="button" href="/compare" id="compare-link">
            比較トレーは空です
          </a>
        </div>
        <script src="/specimens.js?v=20260801" type="module"></script>
      </main>
    </Layout>,
  );
});

app.get("/compare", (c) => {
  const requested = clean(c.req.query("fonts"), 180)
    .split(",")
    .filter(
      (slug, index, values) =>
        slugPattern.test(slug) && Boolean(fontBySlug(slug)) && values.indexOf(slug) === index,
    )
    .slice(0, 4);
  const chosen = requested.map(fontBySlug).filter((font): font is FontRecord => Boolean(font));
  const visible = chosen.length ? chosen : fonts.slice(0, 2);
  return c.html(
    <Layout
      canonical="/compare"
      description="選んだ日本語OFL書体を、同じ制作文で二〜四枚並べて比較します。"
      noindex
      qa={isQa(c)}
      title="比較トレー｜字くらべ"
    >
      <main id="main">
        <p class="eyebrow">COMPARISON TRAY</p>
        <h1>同じ一文を、隣り合わせに。</h1>
        <div class="bench-intro">
          <p class="lead">
            見本棚で選んだ二〜四書体を同じ幅で比べます。印刷すると、画面外でも検討できます。
          </p>
          <Composer />
        </div>
        <section aria-label="比較中の書体" class="comparison-tray">
          {visible.map((font) => (
            <article class="comparison-slip">
              <div class="specimen-meta">
                <h2>{font.family}</h2>
                <span class="kind-tab">{font.kindLabel}</span>
              </div>
              <div class={`proof-strip ${font.cssClass}`} data-sample>
                {defaultSample}
              </div>
              <a href={`/fonts/${font.slug}`}>確認札を見る</a>
            </article>
          ))}
        </section>
        <p>
          <a class="button" href="/">
            見本棚へ戻る
          </a>
        </p>
        <script src="/specimens.js?v=20260801" type="module"></script>
      </main>
    </Layout>,
  );
});

app.get("/guide", (c) =>
  c.html(
    <Layout
      canonical="/guide"
      description="字くらべで制作文を安全に試し、書体の用途と公式ライセンスを確認する手順。"
      qa={isQa(c)}
      title="使い方｜字くらべ"
    >
      <main id="main">
        <p class="eyebrow">THREE STEPS</p>
        <h1>一文、二枚、最後に原文。</h1>
        <section class="guide-grid">
          <article class="guide-card">
            <span class="symbol">Aa</span>
            <h2>一文を通す</h2>
            <p>実際に使う80文字以内の文を入力します。文面は端末内の見本へ反映するだけです。</p>
          </article>
          <article class="guide-card">
            <span class="symbol">2</span>
            <h2>隣で比べる</h2>
            <p>二〜四書体を比較トレーへ入れ、字幅、密度、読みやすさ、印象を同じ条件で見ます。</p>
          </article>
          <article class="guide-card">
            <span class="symbol">OFL</span>
            <h2>原文へ戻る</h2>
            <p>候補が決まったら、Google Fontsの配布ページとOFL原文を確認してから使います。</p>
          </article>
        </section>
        <section class="prose">
          <h2>掲載の境界</h2>
          <p>
            字くらべはフォントファイルの販売、加工、規約保証を行いません。Google
            Fonts公式リポジトリでOFLを確認できる六書体だけを、原文と一緒に自己配信しています。
          </p>
          <p>
            ロゴ、アプリ同梱、フォント自体の改変・再販売など、用途固有の判断はOFL原文と配布元の案内を優先してください。
          </p>
        </section>
      </main>
    </Layout>,
  ),
);

app.get("/privacy", (c) =>
  c.html(
    <Layout
      canonical="/privacy"
      description="字くらべが送らない入力文と、最大45日だけ保持する匿名操作記録について。"
      qa={isQa(c)}
      title="データの扱い｜字くらべ"
    >
      <main class="prose" id="main">
        <p class="eyebrow">LOCAL PROOF</p>
        <h1>試し書きは、机の外へ出しません。</h1>
        <p>
          入力文はブラウザ内の見本へ反映するだけで、当サービス、Google
          Fonts、Fontsource、そのほかの外部サービスへ送りません。書体ファイルも字くらべと同じホストから配信します。
        </p>
        <h2>端末に残るもの</h2>
        <p>
          比較候補とブラウザ生成UUIDをlocalStorageへ保存します。Cookieは使いません。ブラウザのサイトデータ削除で消せます。
        </p>
        <h2>最大45日残すもの</h2>
        <p>
          訪問、試し書き変更、絞り込み、書体詳細表示、候補保存、比較、公式配布元表示、別日再訪の操作名、UUIDのSHA-256、任意の書体slug、JST日付だけです。IPアドレス、User-Agent、入力文は製品データとして保存しません。
        </p>
      </main>
    </Layout>,
  ),
);

app.get("/healthz", (c) => c.json({ fonts: fonts.length, ok: true }));

app.get("/sitemap.xml", (c) => {
  const paths = ["/", "/guide", "/privacy", ...fonts.map((font) => `/fonts/${font.slug}`)];
  c.header("Cache-Control", "public, max-age=3600, s-maxage=86400");
  c.header("Content-Type", "application/xml; charset=utf-8");
  return c.body(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${canonicalOrigin}${path}</loc></url>`).join("\n")}\n</urlset>`,
  );
});

app.post("/api/events", async (c) => {
  c.header("Cache-Control", "no-store");
  c.header("X-Robots-Tag", "noindex");
  const fetchSite = c.req.header("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return c.json({ error: "cross_site_request" }, 403);
  const origin = c.req.header("origin");
  if (origin && origin !== new URL(c.req.url).origin)
    return c.json({ error: "cross_site_request" }, 403);
  if (!(c.req.header("content-type") ?? "").toLowerCase().startsWith("application/json"))
    return c.json({ error: "unsupported_media_type" }, 415);
  const text = await c.req.text();
  if (new TextEncoder().encode(text).byteLength > 500)
    return c.json({ error: "body_too_large" }, 413);
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return c.json({ error: "invalid_json" }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input))
    return c.json({ error: "invalid_event" }, 400);
  const keys = Object.keys(input);
  if (keys.length !== 2 || !keys.includes("fontSlug") || !keys.includes("name"))
    return c.json({ error: "invalid_event" }, 400);
  const { fontSlug, name } = input as { fontSlug: unknown; name: unknown };
  if (
    typeof name !== "string" ||
    !eventNames.has(name) ||
    typeof fontSlug !== "string" ||
    (fontSlug !== "" && !fontBySlug(fontSlug))
  )
    return c.json({ error: "invalid_event" }, 400);
  const session = c.req.header("x-ji-kurabe-session") ?? "";
  if (!sessionPattern.test(session)) return c.json({ error: "invalid_session" }, 400);
  await c.env.DB.prepare(
    "INSERT INTO product_events(name,session_hash,font_slug,day,is_qa) VALUES(?,?,?,?,?)",
  )
    .bind(name, await sha256(session), fontSlug || null, jstDay(), isQa(c) ? 1 : 0)
    .run();
  return c.json({ ok: true }, 202);
});

app.notFound((c) => {
  if (c.req.path.startsWith("/api/")) return c.json({ error: "not_found" }, 404);
  c.status(404);
  return c.html(
    <Layout
      canonical={c.req.path}
      description="指定された見本札は見つかりません。"
      noindex
      qa={isQa(c)}
      title="見つかりません｜字くらべ"
    >
      <main id="main">
        <section class="empty-state">
          <div aria-hidden="true" class="fallen-slips">
            <i></i>
            <i></i>
          </div>
          <p class="eyebrow">EMPTY TYPE CASE</p>
          <h1>その見本札は、棚にありません。</h1>
          <p>書体名を確かめるか、六つの見本棚へ戻ってください。</p>
          <a class="button primary" href="/">
            見本棚へ戻る
          </a>
        </section>
      </main>
    </Layout>,
  );
});

export const scheduled = async (_controller: ScheduledController, env: Bindings) => {
  await env.DB.prepare(
    "DELETE FROM product_events WHERE created_at < unixepoch() - (45 * 86400)",
  ).run();
};

export { app };
export default { fetch: app.fetch, scheduled };
