# Infernal Production Agent

Lokální aplikace pro sběr live dat ze **spectatované** hry League of Legends,
jejich průběžný transport, potvrzení a export do `.txt`.

Od verze 0.1.6 je Agent připravený na live ingest: LeagueBroadcast WebSocket
poskytuje rychlé eventy a bohaté snapshoty, Riot Live API zůstává jako fallback.

## Architektura (podle workflow §45, §69)

Klíčový princip: **NENÍ to `League → TXT`**. Vše míří do jednoho objektu
`ConfirmedGame` (source of truth), ze kterého čtou exportéry:

```
League Live API ─┐
                 ├──► ConfirmedGame ──► TxtExporter        (aktivní)
(Screenshot)  ───┘                 └──► DatabaseExporter   (Fáze 2, stub)
```

| Vrstva | Soubor | Role |
|---|---|---|
| Live API klient | `src/league/LiveClientApi.ts` | čte `127.0.0.1:2999/liveclientdata/allgamedata` |
| LeagueBroadcast | `src/live/LeagueBroadcastCollector.ts` | WebSocket eventy + K/D/A, CS, gold, itemy a čas |
| Live publisher | `src/live/LiveStreamPublisher.ts` | JSONL audit, outbox a volitelný HTTP ingest |
| Mock zdroj | `src/league/MockLiveClient.ts` | simuluje hru bez League (`--mock`) |
| Collector | `src/league/LeagueDataCollector.ts` | polling smyčka (1×/s), emituje data/výpadky |
| Game session | `src/core/GameSession.ts` | stav jedné hry v paměti |
| Orchestrátor | `src/core/GameManager.ts` | stavový automat, konec hry, recovery, export |
| Model | `src/export/buildConfirmedGame.ts` | Live snapshot → `ConfirmedGame` |
| Export | `src/export/TxtExporter.ts` | strojově čitelný `.txt` (§42) |
| Server | `src/server/server.ts` | REST + WebSocket + dashboard |
| Dashboard | `public/` | diagnostické UI (§4, §12) |

## Spuštění

```bash
npm install
```

**Vyzkoušení bez League (mock režim)** — nasimuluje hru Ixtal vs Freljord,
která po ~90 s „skončí":

```bash
npm run mock
```

**Ostrý provoz s běžící League hrou:**

```bash
npm run dev
```

Pak otevři **http://localhost:4700**.

## Spuštění jako aplikace (Electron) + overlaye

Od Fáze 0 běží vše z jednoho procesu: dashboard jako okno a **oba overlaye se
servírují z téhož serveru** (už se nespouští samostatné Vite dev servery).

```bash
npm run app:build
```

To zbuildí backend (`tsc`), zbuildí ingame overlay a zkopíruje ho do `overlays/`,
a otevře okno appky. Pak už stačí `npm run app` (příp. `npm run app:mock`).
Overlay je pro OBS na `http://localhost:4700/overlay/ingame`.

Zdroj overlaye je v monorepu (`overlays-src/ingame`), přepíšeš ho přes
`INGAME_OVERLAY_DIR`. Draft (pick/ban) Agent neřeší vůbec — běží v Champion
Draftu na webu Infernal League, včetně overlaye.
Ingame overlay i Agent používají běžící **LeagueBroadcast** (`localhost:58869`)
jako primární zdroj live dat.

Zapisovatelná data (`data/`, `games/`, `logs/`) jdou v Electron režimu do
`%APPDATA%\infernal-production-agent` (userData), v dev režimu (`npm run mock/dev`)
zůstávají v repu.

## Scény produkce v OBS (SceneHub)

Scény produkce (Waiting, Standings, Casters, Match intro…) skládá Agent
lokálně, místo aby každý browser source v OBS načítal web
`https://infernal-league.eu/twitch/<scéna>`. Agent načte data scény jednou
přímo ze Supabase, poslouchá tytéž realtime signály jako web a OBS posílá jen
změny. Obrázky (loga, avatary, slidy) bere z diskové keše. Web ani Supabase
egress tím OBS nezatěžuje.

**Vzhled je stejný jako na webu**, protože se nic nepřepisuje: renderer
(`SceneRenderer` + CSS) i načítání dat (`loadSceneData`) se při buildu Agenta
zbalí přímo ze zdrojáků webu (viz níž).

### Přidání scén do OBS

1. Spusť Agenta (stačí okno appky, přihlášení není pro scény nutné).
2. V menu **⋯ → Overlaye pro OBS → Scény produkce → Otevřít** je přehled všech
   adres (nebo rovnou `http://127.0.0.1:4700/scenes`).
3. V OBS přidej **Zdroj → Prohlížeč (Browser)** a nastav:
   - **URL** `http://127.0.0.1:4700/scenes/twitch/<scéna>` (Twitch, produkce 1)
     nebo `http://127.0.0.1:4700/scenes/kick/<scéna>` (Kick, produkce 2),
     např. `…/scenes/twitch/waiting`, `…/scenes/twitch/standings`;
   - **Šířka 1920, Výška 1080**;
   - *Vlastní CSS* nech prázdné (pozadí je průhledné samo);
   - *Vypnout zdroj, když není viditelný* nech **vypnuté** (jako u webu — nástup
     scény se přehraje sám při každém přepnutí, data se drží v Agentovi).
4. Stávající zdroje stačí přepsat: místo `https://infernal-league.eu/twitch/waiting`
   dej `http://127.0.0.1:4700/scenes/twitch/waiting` — slugy scén jsou stejné.
5. Náhled s upozorněními na chybějící data: přidej `?preview=1`. Zkušební split
   (`?demo=1`) jen s přihlášeným producentem.

Slugy: `waiting`, `casters`, `match-intro`, `champion-draft`, `ingame`,
`post-game`, `interview`, `standings`, `lobbies`, `ending` a `panel` (průhledná
vrstva s panely z Caster HUBu, dej ji v OBS nahoru). Ověřené proti webu
jsou zatím **Waiting** a **Standings**; ostatní scény jedou stejným rendererem,
ale před vysíláním je projdi v náhledu.

### Jak to běží

- `GET /scenes/<twitch|kick>/<scéna>` — stránka scény; data přichází přes WebSocket
  (`/scenes/ws/…`; ne SSE — to by se s víc scénami zaseklo na limitu šesti
  spojení prohlížeče na adresu). Po změně dat se scéna jen překreslí (slideshow ani
  stránkování tabulky nezačínají znovu), **Force refresh** ze studia stránku
  v OBS načte znovu. Když Agent spadne, OBS drží poslední obraz a po startu
  Agenta se připojí sám.
- Signál: realtime broadcast `overlay:<produkce>` (stejný jako `OverlayLive` webu,
  i se stejným filtrem — pick v draftu nepřekreslí Waiting ani Standings).
  Jedno načtení na scénu, ne na zdroj v OBS; souběžné stejné dotazy se slučují.
  Pojistné načtení bez signálu jednou za 5 minut (web 1 min).
- Data se čtou **anonymním** klientem jako browser source na webu (na obraz
  nepůjde nic, co RLS nepustí anonymovi). Kde web používá service roli (hovery
  draftu, soupiska šampiona na Endingu), Agent použije přihlášeného producenta.
- Obrázky: `/scenes/img?u=…` a `/img/…` → keš v `data/scene-cache/img`
  (v appce `%APPDATA%\infernal-production-agent\data\scene-cache`). Loga jdou
  přes `/_next/image` webu (zmenšené WebP), stáhnou se jednou a po 7 dnech se
  obnoví na pozadí. Fonty Barlow jsou v Agentovi (`scenes-src/fonts`).
- `GET /scenes/api/<twitch|kick>/<scéna>` vrátí aktuální data scény (ladění).

## Produkční studio (dřív `/production` na webu)

Co scény ukazují (vysílaný event, aktuální zápas, hráči na rozhovor, odpočet),
komentátoři a jejich webky, náhledy a adresy scén pro OBS a Force refresh —
to všechno je v Agentovi: tlačítko **Studio** v horní liště dashboardu
(`http://127.0.0.1:4700/studio/<twitch|kick>`). Web stránku `/production` už nemá.

- Potřebuje **přihlášení přes Discord** s rolí produkce (nebo admin). Studio
  čte a zapisuje přímo do databáze jako přihlášený producent — tytéž RPC
  (`broadcast_set_live`, `caster_assign`, `production_claim`…), tatáž kontrola
  role v databázi a tentýž audit jako dřív web. Web se při ovládání nevolá.
- Produkci drží jeden člověk: **Převzít / Uvolnit produkci** v hlavičce studia.
  Držení obnovuje tep z otevřeného studia (zavřené studio produkci po chvíli
  uvolní samo).
- Data studia se načtou při otevření, po každé akci a po návratu do okna
  (když jsou starší než 30 s) — žádné pravidelné dotazování.
- Náhledy scén jsou lokální scény Agenta (`/scenes/…?preview=1`), takže ani
  náhledy web nenačítají. **Zkušební data** (testovací split) jen pro roli,
  která na ně na webu měla nárok.
- Komponenty studia (`LiveContext`, `Commentators`, `ObsSceneCards`…) a server
  akce jsou zdrojáky webu zbalené do Agenta stejně jako scény (viz níž);
  akce volá klient přes `POST /api/studio/action`, který přijímá jen požadavky
  z vlastní stránky studia a jen akce ze seznamu `STUDIO_ACTIONS`.

Na webu zůstává **Admin → Produkce** (zápasy, slideshow), Caster HUB a Caster desk.

## Podcast studio (dřív `/podcast` na webu)

Tlačítko **Podcast** v horní liště dashboardu (`http://127.0.0.1:4700/podcast`):
název dílu, odpočet, Twitch chat, hosté a jejich webky, ligová scéna, náhledy
a adresy scén. Scény podcastu skládá Agent stejně jako scény produkce:

- v OBS `http://127.0.0.1:4700/scenes/podcast/<scéna>` — slugy `opening`,
  `webky`, `webky-video`, `liga`, `pauza`, `ending` (stejné jako dřív na webu,
  stačí v OBS přepsat začátek adresy),
- signál je realtime kanál `podcast` (stejný jako dřív `PodcastLive` webu),
  každá změna ve studiu překreslí všechny scény podcastu.

Do studia smí admin a člen týmu s rolí **Podcaster** — přihlášený přes Discord
v Agentovi; role produkce k tomu potřeba není (Agent pak na dashboardu hlásí
„Nemáš roli produkce", podcast ale jede). Zápisy jdou přímo do databáze
(`podcast_*` RPC hlídají roli). **Jedinou výjimkou je název streamu na Twitchi**:
Twitch API s tokenem kanálu zná jen web, takže tlačítko *Nastavit na Twitchi*
volá `POST <web>/api/podcast/stream-title` s tokenem přihlášeného uživatele.

### Build a aktualizace scén a studia

Scény a studio jsou v gitu jako **snímek** `scenes-dist/` — release (i v CI)
ho jen zkopíruje do `overlays/scenes` (`npm run install:scenes`, součást
`npm run build:all`). Web k releasu potřeba není (je to soukromé repo, CI ho nemá).

Nový snímek z webu: `npm run build:scenes` — zbalí scény i studio esbuildem ze
sousedního repa webu a rovnou je nainstaluje:

- web je v `../Infernal-League` (přepíšeš `INFERNAL_WEB_DIR`) a musí mít
  `npm install` (React a další balíčky se berou z jeho `node_modules`),
- výstup `scenes-dist/`: `app.js` + `app.css` (klient scén pro OBS),
  `studio.js` + `studio.css` (klient studia), `data.mjs` (data scén a studia
  a server akce, běží v Agentovi), `index.html`, `studio.html`, `fonts/`,
  `build.json` (commit webu, ze kterého snímek vznikl — je vidět na `/scenes`),
- Next.js se nahrazuje shimy v `scenes-src/shims` (`next/cache` → paměťová keš
  s TTL, `@/lib/supabase/server` a `@/lib/auth` → klienti a přihlášení Agenta,
  `next/navigation` a `next/link` pro komponenty studia); server akce dostanou
  v klientu studia most do Agenta (`scenes-src/studio-bridge.ts`), ve scénách
  prázdné náhrady.

**Snímek je stav webu v okamžiku buildu.** Když se na webu změní vzhled scén
nebo studií, dotazy v `scene-data.ts` / `lib/admin/broadcast.ts` /
`lib/podcast*.ts` (nebo
databáze, na kterou sahají): `npm run build:scenes`, commit `scenes-dist`
a release Agenta. Do té doby jede Agent s předchozím snímkem.
Fonty se mění jen výjimečně: `node scripts/fetch-scene-fonts.mjs`.

## Přihlášení a napojení na databázi

Agent už nepoužívá tokeny produkcí ani web na Vercelu. Po přihlášení Discordem
(Supabase Auth, OAuth PKCE) mluví **přímo se Supabase** jako přihlášený uživatel
a oprávnění hlídá databáze (RLS, `is_producer()`).

- Přihlášení se otevře v systémovém prohlížeči a vrací se na
  `http://127.0.0.1:4700/auth/callback`. Tuhle adresu musí owner přidat v Supabase
  → Authentication → URL Configuration → Redirect URLs.
- Session se ukládá do userData **šifrovaně** (Electron `safeStorage`); mimo
  Electron (dev, mock) jako prostý soubor v `data/` s varováním v logu.
- Program, výsledek hry a návrat ke hře jdou přímo do databáze (`matches`, `games`,
  RPC `agent_submit_game_result`, `agent_reopen_game`). Chyby z databáze jsou česky
  a ukazují se operátorovi; výsledek se při výpadku sítě odesílá znovu (outbox).
- **Živý stav hry se na web neposílá.** Agent pošle jen výsledek po konci hry.
- Data pro ingame overlay (týmy, loga, skóre série, hráči) se načtou při propojení
  hry s webem, po zápisu / návratu výsledku a ručně (menu ⋯ → Načíst program znovu),
  ne na časovač. Při výpadku sítě overlay drží poslední známá data.
- `npm run mock` běží bez přihlášení (bez zápisu na web).
- Adresu a klíč projektu lze přepsat env proměnnými `SUPABASE_URL`, `SUPABASE_ANON_KEY`
  (anon/publishable klíč je veřejný). Obrázky uložené v repu webu se berou z
  `INFERNAL_WEB_URL` (výchozí https://infernal-league.vercel.app).
- Web migrace: `supabase/migrations/20261220120000_agent_prihlaseni_discordem.sql`
  v repu Infernal-League (musí být nasazená před novou verzí Agenta).

## Postup v UI

Dashboard je jedna obrazovka (od 0.1.22):
- vlevo je program produkce,
- vpravo je karta aktuální hry,
- v horní liště jsou světla stavu (Klient, Hra, Broadcast, Web). Když je potřeba
  něco udělat, pod lištou se ukáže pruh s pokynem.

Ruční hra, Export .TXT, overlaye pro OBS a vypnutí autopilota jsou v menu **⋯**.

### Autopilot (výchozí)

1. Vpravo nahoře se **přihlas přes Discord** (stejně jako na webu). Pustí tě jen
   ten, kdo má v lize roli produkce (`admin` / `producer`); jinak se ukáže
   „Nemáš roli produkce“. Tlačítko **Odhlásit** je v tom samém okně.
2. Po startu vyber produkci (Twitch nebo Kick — smíš obě). Agent jako přihlášený
   producent načte dnešní program (každých 15 s znovu) a první hru bez výsledku připraví sám (karta *Čeká na start*).
3. Start hry pozná sám. Hru s daty předchozí hry, která ještě visí
   na výsledkové obrazovce, nepřevezme.
4. Po konci hry vítěze odhadne a výsledek zapíše na web. Web založí další hru
   série a Agent na ni hned přejde. Po konci série přejde na další zápas programu.
5. Produkce jen kontroluje vítěze. Klikem na odhadnutý tým odhad potvrdí,
   nebo zvolí druhý tým.
   - Vítěze **předchozí hry** jde opravit v programu tlačítkem *Opravit*,
     i když už Agent čeká na další hru.
   - Bez odhadu (surrender) Agent čeká, až vítěze zvolí produkce.

Hru založenou ručně autopilot nepřepíše. Převezme to až po jejím konci.

### Ruční hra

1. V menu **⋯ → Ruční hra** vyplň týmy, číslo hry, sérii a stranu → **Založit hru**.
2. Karta přejde na *Čeká na start*. Jakmile LeagueBroadcast nebo Live API začne
   odpovídat, přejde na `LIVE` a ukazuje souhrn hry. Hráče (K/D/A, CS, gold, itemy)
   rozbalíš pod ním.
3. Po konci hry (Live API mlčí ~12 s, nebo tlačítkem *Ukončit hru ručně*) se
   ukáže *Konec hry* a zmrazí se **final live snapshot**.
4. Zvol vítěze a v menu **⋯** klikni na **Export .TXT**.

## Výstup

Ve složce `games/<datum>_<team1>_<team2>_G<n>/`:

- `export.txt` + `Infernal_<team1>_vs_<team2>_Game<n>_<datum>.txt` — finální export
- `confirmed.json` — source of truth (§50)
- `live_final.json` — final live snapshot
- `live_events.jsonl` — průběžné eventy/snapshoty pro testování databázového kontraktu
- `live_state.json` — poslední publikovaný stav hry

Export obsahuje za každý tým draky podle typu (včetně Eldera a dračí duše),
barony a věže, u hry prvního draka, barona a věž a sekci `OBJECTIVES` s časovou
osou (`čas;objektiv;typ;tým;stolen`). Věže jdou z Riot Live API, draci a baroni
z LeagueBroadcastu.

Gold je v celých číslech. Sekce `GOLD` má vzorek každých 30 s herního času
(`čas;modří;červení;rozdíl`). Hráči mají `solo_kills` (killy bez asistence
spoluhráčů, z Riot Live API — počítají se jen od chvíle, kdy se spectator
připojil do hry), `slot` (role podle pořadí v týmu),
`opponent` a rozdíl goldu proti protivníkovi na stejné roli ve 14. minutě
(`gold_diff_at_14`). V `confirmed.json` je časová osa goldu týmů (`goldTimeline`)
a gold hráčů ve 14. minutě (`laneGoldAt14`).

`data/current_game/live_snapshot.json` je recovery snapshot (každých 5 s při LIVE).

Bez databázového endpointu běží publisher v režimu `local-only`. Pozdější
Supabase Edge Function se zapne přes `INFERNAL_INGEST_URL` a
`INFERNAL_INGEST_TOKEN`; formát je popsán v `docs/LIVE_DATA_CONTRACT.md`.

## Co Fáze 1A záměrně NEřeší

Screenshot, AI extrakci, reconciliation, review/confirm obrazovku, databázi,
web, účty. Damage / Gold / Gold-per-min proto zůstávají prázdné (přijdou ze
screenshotu ve Fázi 1B). Vision Score je live-only (§23).
