import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Miniflare } from "miniflare";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app, canonicalOrigin, eventNames, fonts, scheduled, type Bindings } from "../src/worker";

const pathOf = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const session = "f72e17de-0d95-4bba-84e9-a6638e0308df";
let miniflare: Miniflare;
let bindings: Bindings;

const eventRequest = (
  name: string,
  fontSlug = "",
  options: { body?: string; origin?: string; qa?: boolean; session?: string; type?: string } = {},
) => ({
  body: options.body ?? JSON.stringify({ fontSlug, name }),
  headers: {
    "content-type": options.type ?? "application/json",
    origin: options.origin ?? "http://localhost",
    "x-ji-kurabe-qa": options.qa ? "1" : "0",
    "x-ji-kurabe-session": options.session ?? session,
  },
  method: "POST",
});

beforeAll(async () => {
  const script = "export default { fetch() { return new Response('test') } }";
  miniflare = new Miniflare({
    workers: [
      {
        config: {
          name: "ji-kurabe-test",
          compatibilityDate: "2026-07-29",
          manifest: {
            mainModule: "index.mjs",
            modulesRoot: process.cwd(),
            modules: { "index.mjs": { type: "esm", contents: script } },
          },
          env: { DB: { type: "d1", id: "ji-kurabe-test" } },
        },
      },
    ],
  });
  const database = await miniflare.getD1Database("DB");
  const migration = await readFile(pathOf("../migrations/0001_product.sql"), "utf8");
  for (const statement of migration
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean))
    await database.prepare(statement).run();
  bindings = {
    ASSETS: { fetch: async () => new Response("asset") } as unknown as Fetcher,
    DB: database as unknown as D1Database,
  };
});

beforeEach(async () => {
  await bindings.DB.prepare("DELETE FROM product_events").run();
});
afterAll(async () => miniflare.dispose());

describe("public pages", () => {
  it.each([
    ["/", 'class="specimen-rack"', `${canonicalOrigin}/`],
    ["/compare", 'class="comparison-tray"', `${canonicalOrigin}/compare`],
    ["/guide", "一文、二枚、最後に原文。", `${canonicalOrigin}/guide`],
    ["/privacy", "試し書きは、机の外へ出しません。", `${canonicalOrigin}/privacy`],
  ])("renders %s", async (path, marker, canonical) => {
    const response = await app.request(path, undefined, bindings);
    const body = await response.text();
    expect(response.status).toBe(200);
    expect(body).toContain(marker);
    expect(body).toContain(`href="${canonical}" rel="canonical"`);
    expect(body).not.toMatch(/成功条件|市場スコア|公開実験|収益性|仮説/);
    expect(response.headers.get("content-security-policy")).toContain("font-src 'self'");
    expect(response.headers.get("content-security-policy")).not.toContain("unsafe-inline");
    expect(response.headers.get("permissions-policy")).toContain("geolocation=()");
  });

  it("communicates a proofing desk through physical forms", async () => {
    const body = await (await app.request("/", undefined, bindings)).text();
    for (const marker of [
      'class="composer"',
      'class="specimen-rack"',
      'class="comparison-dock"',
      "TYPE PROOF DESK",
      "見本棚",
      "比較トレー",
    ])
      expect(body).toContain(marker);
  });

  it("publishes exactly six curated font slips", async () => {
    const body = await (await app.request("/", undefined, bindings)).text();
    expect(fonts).toHaveLength(6);
    for (const font of fonts) {
      expect(body).toContain(`data-tool="${font.slug}"`);
      expect(body).toContain(font.family);
      expect(body).toContain(`/fonts/${font.slug}/font.css`);
    }
    expect(body).toContain("6 / 6 書体");
  });

  it("filters the shelf by kind and intended use", async () => {
    const display = await (await app.request("/?kind=display", undefined, bindings)).text();
    expect(display).toContain("Dela Gothic One");
    expect(display).not.toContain('data-tool="noto-serif-jp"');
    expect(display).toContain("1 / 6 書体");
    const body = await (await app.request("/?use=body", undefined, bindings)).text();
    expect(body).toContain('data-tool="noto-sans-jp"');
    expect(body).toContain('data-tool="noto-serif-jp"');
    expect(body).toContain('data-tool="biz-udpgothic"');
    expect(body).not.toContain('data-tool="dela-gothic-one"');
  });

  it.each(fonts)("publishes $family with official and bundled license paths", async (font) => {
    const response = await app.request(`/fonts/${font.slug}`, undefined, bindings);
    const body = await response.text();
    expect(response.status).toBe(200);
    expect(body).toContain(`${font.family}を試す`);
    expect(body).toContain(font.sourceUrl);
    expect(body).toContain(font.licenseUrl);
    expect(body).toContain(font.licensePath);
    expect(body).toContain("2026-08-01");
    expect(body).toContain("OFL");
  });

  it("compares only known, unique fonts and caps the tray at four", async () => {
    const body = await (
      await app.request(
        "/compare?fonts=noto-sans-jp,noto-serif-jp,bad,noto-sans-jp,dela-gothic-one,zen-kurenaido,kaisei-decol",
        undefined,
        bindings,
      )
    ).text();
    for (const family of ["Noto Sans JP", "Noto Serif JP", "Dela Gothic One", "Zen Kurenaido"])
      expect(body).toContain(family);
    expect(body).not.toContain("Kaisei Decol");
    expect(body).toContain('content="noindex,nofollow"');
  });

  it("has a six-font health baseline and nine sitemap URLs", async () => {
    expect(await (await app.request("/healthz", undefined, bindings)).json()).toEqual({
      fonts: 6,
      ok: true,
    });
    const sitemap = await (await app.request("/sitemap.xml", undefined, bindings)).text();
    expect([...sitemap.matchAll(/<loc>/g)]).toHaveLength(9);
    for (const font of fonts) expect(sitemap).toContain(`${canonicalOrigin}/fonts/${font.slug}`);
    expect(sitemap).not.toContain("/compare");
  });

  it("returns a branded noindex 404", async () => {
    const response = await app.request("/missing", undefined, bindings);
    const body = await response.text();
    expect(response.status).toBe(404);
    expect(body).toContain("その見本札は、棚にありません");
    expect(body).toContain('content="noindex,nofollow"');
    expect((await app.request("/fonts/not-real", undefined, bindings)).status).toBe(404);
  });
});

describe("anonymous metrics boundary", () => {
  it("accepts all eight event names without sample text", async () => {
    expect(eventNames).toHaveProperty("size", 8);
    for (const name of eventNames) {
      const response = await app.request(
        "/api/events",
        eventRequest(name, name === "font_opened" ? "noto-sans-jp" : ""),
        bindings,
      );
      expect(response.status).toBe(202);
    }
    const rows = await bindings.DB.prepare(
      "SELECT name,session_hash,font_slug,is_qa FROM product_events ORDER BY id",
    ).all<{ font_slug: string | null; is_qa: number; name: string; session_hash: string }>();
    expect(rows.results).toHaveLength(8);
    expect(rows.results?.every((row) => row.session_hash.length === 64)).toBe(true);
    expect(JSON.stringify(rows.results)).not.toContain("雨上がり");
  });

  it("separates QA events from production metrics", async () => {
    await app.request("/api/events", eventRequest("visited", "", { qa: true }), bindings);
    await app.request("/api/events", eventRequest("visited"), bindings);
    const counts = await bindings.DB.prepare(
      "SELECT SUM(CASE WHEN is_qa=0 THEN 1 ELSE 0 END) AS real,SUM(CASE WHEN is_qa=1 THEN 1 ELSE 0 END) AS qa FROM product_events",
    ).first<{ qa: number; real: number }>();
    expect(counts).toEqual({ qa: 1, real: 1 });
  });

  it.each([
    ["bad event", eventRequest("unknown"), 400, "invalid_event"],
    ["bad font", eventRequest("font_opened", "unknown-font"), 400, "invalid_event"],
    ["bad session", eventRequest("visited", "", { session: "bad" }), 400, "invalid_session"],
    [
      "bad origin",
      eventRequest("visited", "", { origin: "https://evil.example" }),
      403,
      "cross_site_request",
    ],
    [
      "bad media",
      eventRequest("visited", "", { type: "text/plain" }),
      415,
      "unsupported_media_type",
    ],
    ["bad json", eventRequest("visited", "", { body: "{" }), 400, "invalid_json"],
    [
      "extra field",
      eventRequest("visited", "", {
        body: JSON.stringify({ extra: true, fontSlug: "", name: "visited" }),
      }),
      400,
      "invalid_event",
    ],
    [
      "large body",
      eventRequest("visited", "", {
        body: JSON.stringify({ fontSlug: "", name: "visited", pad: "x".repeat(600) }),
      }),
      413,
      "body_too_large",
    ],
  ])("rejects %s", async (_label, request, status, error) => {
    const response = await app.request("/api/events", request, bindings);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
  });

  it("removes events older than forty-five days", async () => {
    await bindings.DB.prepare(
      "INSERT INTO product_events(name,session_hash,font_slug,day,is_qa,created_at) VALUES('visited',?,'noto-sans-jp','2026-01-01',0,unixepoch()-46*86400)",
    )
      .bind("a".repeat(64))
      .run();
    await scheduled({} as ScheduledController, bindings);
    expect(
      (
        await bindings.DB.prepare("SELECT COUNT(*) AS total FROM product_events").first<{
          total: number;
        }>()
      )?.total,
    ).toBe(0);
  });
});

describe("static product contract", () => {
  it("keeps visual and privacy constraints in code", async () => {
    const [worker, styles, common, specimens] = await Promise.all([
      readFile(pathOf("../src/worker.tsx"), "utf8"),
      readFile(pathOf("../public/styles.css"), "utf8"),
      readFile(pathOf("../public/common.js"), "utf8"),
      readFile(pathOf("../public/specimens.js"), "utf8"),
    ]);
    expect(styles).toContain("clamp(1.7rem, 3.4vw, 2.15rem)");
    expect(styles).not.toMatch(/gradient/i);
    expect(styles).toContain("@media print");
    expect(worker).not.toMatch(/成功条件|市場スコア|公開実験|収益性|仮説/);
    expect(`${common}\n${specimens}`).not.toContain("innerHTML");
    expect(specimens).toContain("textContent");
    expect(specimens).toContain('record("sample_changed")');
    expect(common).not.toContain("input.value");
  });

  it.each(fonts)("self-hosts $family CSS, WOFF2 shards, and OFL", async (font) => {
    const root = pathOf(`../public/fonts/${font.slug}`);
    const [css, license, files] = await Promise.all([
      readFile(`${root}/font.css`, "utf8"),
      readFile(`${root}/OFL.txt`, "utf8"),
      readdir(`${root}/files`),
    ]);
    expect(css).toContain(".woff2");
    expect(css).not.toMatch(/https?:\/\//);
    expect(license).toContain("SIL OPEN FONT LICENSE");
    expect(files.some((file) => file.endsWith(".woff2"))).toBe(true);
  });
});
