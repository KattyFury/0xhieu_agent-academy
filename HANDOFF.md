# HANDOFF: Agent Academy (2026-11-29)

Spec: `docs/spec-v1.2.md` (platform; §14 = decisions). Rules: `CLAUDE.md`. History: `docs/archive/`.

## Hover (2026-12-03, live)
Anything clickable: yellow fill + black text; yellow buttons turn black. Block at the end of the stylesheet; keep it last. Only a few elements mouse-over tested, no full visual pass.
`CF_API_TOKEN` in keys.env was rejected on 2026-12-03 (authentication error); deployed with the machine's own wrangler login. Token still needs replacing.

## Course 3 "Personal finance" (draft, 2026-12-10)
- All 6 lessons live by link only: `/course/3/0` (`?lang=vi`). In `DRAFTS` (`books.ts`), so not on Courses, certificate list or `/status`. **Waiting for the owner to review.**
- Text: `views/Pages3.tsx`. The VI is the owner's document (written with ChatGPT, 2026-12-10): **do not reword it or write lesson copy yourself**; send changes through the owner. EN is a translation, VND kept. No MoonSafe branding or link; the document's 10%/year debt threshold and age-based split are left out on purpose.
- Calculators in lessons 1, 2, 3, 4, 6 (nothing stored). No wallet needed to learn. Passed quizzes are kept in `localStorage` `academy.quiz3`; page 12 shows the sign step only when all 6 passed (`?qa=passed` forces it). It says "Opens soon" for a saved wallet until the course exists on chain; a real signature is untested.
- BHYT source links on page 7 checked 2026-12-10; recheck when rules change.
- To publish: owner sends `createBook(4, 12)` (ask first), move the entry from `DRAFTS` to `BOOKS`, widen site copy from "courses about AI agents" to short courses in general (and the same line in `CLAUDE.md`).

## Core
Agent Academy = a learning platform of short courses about AI agents: read a little, practice a little, finish to get a certificate (UI never says "book" or "library"; code still does: `book1`, `BOOKS`, `bookId`). Each page = short theory or a small practice; finishing = on-chain certificate. Site-wide copy (home, Courses, certificate) fits ANY course.

## Live
- Contract **AgentAcademy `0x66Ae47EAE1aacFd70148808AE63a5B4A5e882753`** (BSC, verified). Owner 0xhieu.ai `0xe0a34AC1da06423e1e67345828bd629dFAbd4Ca2`; only power = `createBook`.
- Courses (`web/src/books.ts`: URL id → on-chain `chainId`, titles, blurbs): **#1 = bookId 2** (createBook tx `0x771f75e7…6a54`), **#2 = bookId 3** (tx `0x713575ed…3a58`); both 12 chapters, 2026-11-24. All 12 bits (`FULL_MASK` 0xFFF in `chain.ts`) = certificate. bookIds 1, 900, 901 are unused (ids >= 900 = tests).
- Site https://academy.0xhieu.xyz, Worker `academy-web` (`web/`, React + Vite + viem). Deploy: `cd web && npm run build && npx wrangler deploy` (on the PC wrangler's own login works; new files can 404 for ~1 min after deploy). Worker secrets RELAYER_KEY, CLAIM_RELAYER_KEY, TG_*; KV `GAS`. Free gas `/api/claim`, 0.00025 BNB, **two pools** (owner 2026-11-29; limits in Durable Object `GasGate`, `worker/gate.ts`; server picks by Agent ID): **Agent ID pool** (no ID, wallet 0 BNB, 1/IP/day, 10/day, relayer `0x3d7e23d7185AA76A68e238608DDa3fb7F6AED0fE`, funded 0.007 BNB on 2026-11-29, ~26 sends, owner chose a small amount for safety; if drained it just stops) and **lesson pool** (ID holder under 0.0002 BNB, 5/IP/day, 20/day, relayer `0x49CBB7477b163F4613f08995E1dE61a502b2A43c`). Once per address per pool. Telegram warns once a day when a pool is empty. Top-ups by the owner. Gas box: course 1 pages 2 and 7, course 2 page 1.
- Landing `/` (2026-11-26, owner): headline, one button "Start learning", 4 steps. No course list or certificate section.
- Routes: `/`, `/courses` (page named "Courses"; old `/library` works), `/course/<1|2>/<pair 0-5>[/practice]` (higher numbers clamp to 5; old `/book/…` links still work), `/certificate`, `/certificate/<1|2>/0x…`. Valid-route list in 2 places: `pickView` in `App.tsx` and `VALID_PATH` in `worker/index.ts` (keep in sync).
- `/status` (not in the navbar) + `/api/status`: totals of different wallets that saved on courses 1-2 (the contract requires an Agent ID; owner wallet included) and a list of those wallets (no Agent ID / .ai name). `worker/status.ts`: a Durable Object alarm (`worker/clock.ts`; the free plan's 5 cron triggers are all used; any `/api/status` request restarts it) every 5 min reads new `ChapterCompleted` logs from publicnode into KV `GAS` key `status`; history before block 135,560,000 is a seed in that file (2026-11-26: 6 wallets). If it falls > 295,000 blocks (~1.4 days) behind it stops with an error: rescan and update the seed + KV.
- `/status` layout: fits one screen; 3 number columns (wallets, certificates per course) + wallet table (yellow check = certificate, links to BscScan); only the table scrolls. ds-check 0 issues.
- Counter catch-up: publicnode answers 429 to the Worker during backfill, so it advanced about 10k blocks per run (chunks already read are kept). On 2026-11-26 it was ~132k blocks behind and moving; not yet seen caught up.
- Giveaway list: `cd web && npx tsx scripts/certified-wallets.ts <bookId 2|3>`: wallets from `/api/status`, each checked with `hasCertificate`, owner left out; it stops if the counter is behind. Never trust old `getLogs` from publicnode (returns `[]` with no error).

## Courses (last deploy 2026-11-29, Worker version b2a3e1ed)
- 2 courses x 12 pages (6 pairs: odd = LEARN, even = PRACTICE); text in `web/src/views/Pages.tsx` (course 1) and `Pages2.tsx` (course 2), every string a `t(en, vi)` pair. `Reader.tsx` is shared; one page at a time.
- **Voice (owner approved 2026-11-29, after rejecting a shortened version as curt and not ELI12):** each page starts with what it helps you do and why; full friendly sentences to "you"; every hard word explained with an everyday comparison where it first appears; say what to do next. Length is fine; never cut explanations to save words. The owner has not re-read all 24 pages yet.
- Course 1: page 1 = what a wallet for AI is; **page 2 = wallet + Agent ID on the phone** (`PhoneCheck`; 9 real screenshots `web/public/guide/p2-*.webp`, app in Vietnamese, address and account number masked; course 2 page 1 reuses it). Nothing is captured after face verification: don't invent those screens.
- Later pages are locked until the learner confirms (`academy.ready`) or the saved wallet holds an Agent ID (`BookContent.gate`). `?qa=notready` = locked state.
- 3 stages (`Stages`): page 2 get a wallet, pages 3-4 connect your AI, page 6 use it. Page 3 picks `track` (`own` / `pro`, `academy.track`; nothing pre-ticked) for pages 4 and 6. `own` = no extra cost; Binance AI Pro = uses credits.
- Only the Agent ID step needs our own screenshots; other phone steps link Binance's official guide. Way into the wallet: menu buttons -> Khác (More) -> Agentic Wallet. Never put a real login QR on the site (red line).
- Drawn examples (`views/Art.tsx`) are folded (`.art-fold`); real screenshots stay open. Practice replies come from a real read-only run on 2026-11-28 (skill 1.15 / baw 1.12.0).
- Saves: course 1 at page 12 (0xFFF); course 2 at pages 4/8/12 (0x00F/0x0FF/0xFFF). Chain is checked first (already saved / no Agent ID). The Copy button stays once a wallet is saved, shows which wallet, offers "Change wallet". Copy = shown sentence + hidden technical block (`savePrompt`, `books.ts`). After the last save the site polls 5 s for 5 min, then `CertPopup`; course 1 then links to course 2. Share page: any name up to 40 chars, Download PNG.
- Look: Swiss Editorial (`styles.css`). QA URLs: `?qa=notready|own|pro|nowallet|copied|timeout|confirmed|cert|unpublished|error`, `?lang=vi`.

## Hackathon (deadline 2026-12-09 08:00 UTC)
- Need >= 30 real Agent ID addresses calling the contract. Red lines: no Binance/BNB in project/domain, no web login/QR, prompts always wait for "confirm", Agent ID never used to look up others. No fake interactions.
- Only calls after 2026-11-18 08:00 UTC count. No pre-registration; one project per team; one prize per project.
- Submission form: project name, website, contract address, how Agent ID is used (contract reverts `NoAgentId` without one), reward wallet. Also state: owner's only power = `createBook`; free gas = 0.00025 BNB in two pools (see Live): wallets without an Agent ID (0 BNB) can get gas to claim one; ID holders under 0.0002 BNB get gas to save.
- Open: owner power is in README only, not on the site.

## Next
1. Owner reads both courses on a phone; fix by page number + sentence. Best test: watch a non-technical person do course 1 unaided. Owner reports 44 participants; where learners drop off is not measured.
2. **Binance AI Pro is untested on the save prompt** (it contains `baw` commands). If it can't follow it, phone-only learners can't finish: test it, or say so on page 3.
3. No real free-gas send seen under the two-pool rules (limits tested locally with parallel requests). Check one 0 BNB wallet and the Telegram message ("Agent ID pool").
4. Watch both pools (balances in Live are from 2026-11-29); top-ups by the owner (`baw wallet send` only reaches addresses in the Binance app address book).
5. Page 4 sign-in has no real screenshots (and the install sentence there is untested).
6. `/status` counter: check `/api/status` `block` is near the chain head, then run the giveaway script once (full export never tested).
7. Page 2/4/6 labels say LEARN/PRACTICE by position; page 2 is now practice. Get >= 30 Agent ID holders saving (last count not rechecked here); submit by 2026-12-09 08:00 UTC.

## Gotchas
- Another Claude session once edited this repo at the same time: commit files by name, check `git status` first. `docs/certified-wallets.csv` and `docs/lessons-*.md` were already uncommitted before 2026-11-29 and are left alone.
- Source files use CRLF (scripted edits must handle it).
- Owner wants screenshots before claiming done; deploy after verified changes without asking.
- QA: headless Chrome over CDP works for tall phone pages (the Chrome extension times out on them). After copy changes, crawl all pages in EN and VI for wrong-language lines (EN pages may quote Vietnamese button names only in curly quotes).
- Design: `D:\Codes\0xhieu\design` (README "Swiss Editorial"); run `node D:/Codes/0xhieu/design/ds-check.mjs <url> --product 0xhieu-xyz` after UI changes (0 issues). Copy `design/web.css` into `web/src/ds/web.css` when the DS changes.
- Foundry: `~/bin/forge.exe`; `contracts/lib` not committed (README has the install command). `ETHERSCAN` key in `D:\Codes\.secrets\keys.env` (also `ACADEMY_CLAIM_RELAYER_KEY`; sync it to the other machine).
