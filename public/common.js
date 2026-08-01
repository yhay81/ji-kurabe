const storage = globalThis.localStorage;
const sessionKey = "ji-kurabe:session";
const seenKey = "ji-kurabe:last-day";
const qa = document.documentElement.dataset.qa === "1";

const uuid = () => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (value) =>
    (
      Number(value) ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(value) / 4)))
    ).toString(16),
  );
};

let session = storage.getItem(sessionKey);
if (!session || !/^[0-9a-f-]{36}$/i.test(session)) {
  session = uuid();
  storage.setItem(sessionKey, session);
}

export const record = (name, fontSlug = "") =>
  fetch("/api/events", {
    body: JSON.stringify({ fontSlug, name }),
    headers: {
      "content-type": "application/json",
      "x-ji-kurabe-qa": qa ? "1" : "0",
      "x-ji-kurabe-session": session,
    },
    keepalive: true,
    method: "POST",
  }).catch(() => undefined);

const today = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
const lastDay = storage.getItem(seenKey);
record(lastDay && lastDay !== today ? "returned" : "visited");
storage.setItem(seenKey, today);

for (const link of document.querySelectorAll("[data-event]")) {
  link.addEventListener("click", () => record(link.dataset.event, link.dataset.font || ""));
}

if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => undefined));
}
