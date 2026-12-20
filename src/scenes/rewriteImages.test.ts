import { test } from "node:test";
import assert from "node:assert/strict";
import { allowedImageHosts, isCacheableImage, localImageUrl, rewriteImages } from "./rewriteImages.js";

const hosts = { webUrl: "https://infernal-league.eu", supabaseUrl: "https://abc.supabase.co" };
const storage = "https://abc.supabase.co/storage/v1/object/public/media/teams/logo.png";

test("obrázky ze Supabase Storage jdou přes lokální keš", () => {
  const out = rewriteImages({ team: { logoUrl: storage } }, hosts);
  assert.equal(out.team.logoUrl, localImageUrl(storage));
});

test("relativní obrázky webu dostanou adresu webu", () => {
  const next = `/_next/image?url=${encodeURIComponent(storage)}&w=640&q=80`;
  const out = rewriteImages({ a: "/img/roles/top.png", b: next, c: "/logo.png" }, hosts);
  assert.equal(out.a, localImageUrl("https://infernal-league.eu/img/roles/top.png"));
  assert.equal(out.b, localImageUrl(`https://infernal-league.eu${next}`));
  assert.equal(out.c, localImageUrl("https://infernal-league.eu/logo.png"));
});

test("Discord avatar a Data Dragon se kešují", () => {
  const avatar = "https://cdn.discordapp.com/avatars/1/abc.png?size=256";
  const champ = "https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Ahri_0.jpg";
  const out = rewriteImages([avatar, champ], hosts);
  assert.deepEqual(out, [localImageUrl(avatar), localImageUrl(champ)]);
});

test("webka, text a cizí hosty zůstávají beze změny", () => {
  const data = {
    webcamUrl: "https://vdo.ninja/?view=abc",
    name: "Ember Wolves",
    path: "/hub/tymy",
    foreign: "https://evil.example.com/x.png",
    scheduledAt: "2026-12-20T18:00:00Z",
    nested: [{ count: 3, flag: true, none: null }],
  };
  assert.deepEqual(rewriteImages(data, hosts), data);
});

test("vstupní data se nemění", () => {
  const data = { logoUrl: storage };
  rewriteImages(data, hosts);
  assert.equal(data.logoUrl, storage);
});

test("keš pouští jen obrázky z povolených hostů", () => {
  const allowed = allowedImageHosts(hosts);
  assert.equal(isCacheableImage(storage, allowed), true);
  assert.equal(isCacheableImage("https://infernal-league.eu/api/admin", allowed), false);
  assert.equal(isCacheableImage("http://127.0.0.1:4700/img/x.png", allowed), false);
  assert.equal(isCacheableImage("file:///C:/Windows/x.png", allowed), false);
  assert.equal(isCacheableImage("nesmysl", allowed), false);
});
