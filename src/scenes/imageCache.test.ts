import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ImageCache } from "./imageCache.js";

function tempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "scene-cache-"));
}

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);

function fakeFetch(calls: { count: number }, response: () => Response): typeof fetch {
  return (async () => {
    calls.count += 1;
    return response();
  }) as typeof fetch;
}

test("obrázek se stáhne jednou a dál jde z disku", async () => {
  const calls = { count: 0 };
  const cache = new ImageCache(tempDir(), fakeFetch(calls, () => new Response(png, { headers: { "content-type": "image/png" } })));
  const first = await cache.get("https://abc.supabase.co/a.png");
  const second = await cache.get("https://abc.supabase.co/a.png");
  assert.equal(calls.count, 1);
  assert.equal(first.type, "image/png");
  assert.deepEqual(fs.readFileSync(second.file), png);
});

test("souběžné požadavky sdílí jedno stažení", async () => {
  const calls = { count: 0 };
  const cache = new ImageCache(tempDir(), fakeFetch(calls, () => new Response(png, { headers: { "content-type": "image/png" } })));
  await Promise.all([cache.get("https://x/b.png"), cache.get("https://x/b.png"), cache.get("https://x/b.png")]);
  assert.equal(calls.count, 1);
});

test("odpověď, která není obrázek, se neuloží", async () => {
  const calls = { count: 0 };
  const cache = new ImageCache(tempDir(), fakeFetch(calls, () => new Response("<html>", { headers: { "content-type": "text/html" } })));
  await assert.rejects(cache.get("https://x/c.png"), /není obrázek/);
  assert.equal(cache.stale("https://x/c.png"), null);
});

test("chyba serveru se nehlásí jako obrázek", async () => {
  const cache = new ImageCache(tempDir(), fakeFetch({ count: 0 }, () => new Response("", { status: 404 })));
  await assert.rejects(cache.get("https://x/d.png"), /HTTP 404/);
});
