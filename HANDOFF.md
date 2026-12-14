# HANDOFF: Agent Academy (2026-12-14)

Spec: `docs/spec-v1.2.md` (§14 = decisions). Rules: `CLAUDE.md`. History: git.

Short courses: read a little, practice a little, finish to get an on-chain certificate. UI says "course" (code says `book`). Site-wide copy fits ANY course.

## Live
- https://academy.0xhieu.xyz, Worker `academy-web` (`web/`, React + Vite + viem). Deploy: `cd web && npm run build && npx wrangler deploy` (new files can 404 for ~1 min). PC has no wrangler login: prefix `CLOUDFLARE_API_TOKEN=$CF_API_TOKEN CLOUDFLARE_ACCOUNT_ID=$CF_ACCOUNT_ID` from keys.env (worked 2026-12-11).
- Contract **AgentAcademy `0x66Ae47EAE1aacFd70148808AE63a5B4A5e882753`** (BSC, verified). Owner 0xhieu.ai `0xe0a34AC1da06423e1e67345828bd629dFAbd4Ca2`; only power = `createBook`. All 12 bits = certificate.
- Courses (`web/src/books.ts`): #1 = bookId 2, #2 = bookId 3 (wallet courses), **#3 Get started with Personal finance = bookId 4** (2026-12-10; title changed 2026-12-12, more modest). Ids 1, 900, 901 unused.
- 2026-12-10: 52 wallets, 52 certificates course 1, 46 course 2, 0 course 3.

## Course 3 (published 2026-12-10)
- **Core + original text: `docs/course3-core-vi.md`**; compare against it before changing the course. Since 2026-12-12 (owner: "tôi nói ELI12") `Pages3.tsx` lessons 1-6 are deliberately longer than that doc: full friendly sentences, every hard word explained but kept (sinking fund, quỹ dự phòng, lãi suất, dư nợ, stablecoin, lạm phát...). Do not shorten them again. Language is remembered in `localStorage` `academy.lang` (first visit = English; `?lang=` wins), and right quiz answers in `academy.quiz3.right` (owner 2026-12-12: reload must not reset them). The monthly saved amount is "tiền tiết kiệm", never "tiền dư".
- `views/Pages3.tsx`. The VI is the owner's text (written with ChatGPT): **do not reword it or write lesson copy yourself**. EN is NOT a plain translation (owner 2026-12-11): own USD amounts at US living costs, no Vietnam-only content (no BHYT); VI in VND. No MoonSafe branding; no 10%/year debt threshold, no age-based split.
- 6 lessons = learn + quiz; calculators in 1, 2, 3, 4, 6. No wallet needed to learn. Passed quizzes in `localStorage` `academy.quiz3`; page 12 shows signing only after all 6 (`?qa=passed`).
- No real signature on course 3 seen yet. BHYT links on page 7 (VI only) checked 2026-12-10.

## Course 4 (published 2026-12-14): #4 Personal finance in practice = bookId 5
- `views/Pages4.tsx` reads `docs/course4-core-{vi,en}.md` directly: edit the .md, build, deploy. Keep the two files in step (12 pages, 6 quizzes of 5, same answers). EN has its own USD numbers.
- 6 lessons = learn + practice; quizzes in `academy.quiz4`; one save on page 12 (`SignSection` shared with course 3).
- Claude + Codex rewrite; all 30 answers and the arithmetic checked. ds-check 0, quizzes clicked through VI + EN at 393px.
- Quiz pass is browser-only (and `?qa=passed` skips it), same as course 3: the certificate proves the signature, not the quizzes.
- On chain 2026-12-14: `createBook(5, 12)`, tx `0x6ae139f39f3b95fe5eac8344604d0077ff62adb17e90836b7d148090946cf100`, `books(5)` = 12. To do: owner's test signature, then turn Developer Mode off.

## Courses 1 and 2
- 2026-12-14 (owner asked): ELI12 + fact pass on courses 1-3, pushed and live (Worker version f40917b7). AI Pro credits are 250K per **month** (official FAQ); Agent ID bonus claim removed (not in the FAQ). Address Book menu path comes from the Binance skill docs, not seen on a phone.
- `Pages.tsx`, `Pages2.tsx`, shared `Reader.tsx`; every string `t(en, vi)`; 6 pairs, one page at a time.
- Voice (approved 2026-11-29): full friendly ELI12 sentences, hard words explained, length is fine.
- Course 1 page 2 = wallet + Agent ID with 9 real screenshots (`public/guide/p2-*.webp`); nothing after face verification: don't invent those screens. Later pages locked until confirmed or the wallet holds an Agent ID.
- Saves: course 1 at page 12; course 2 at pages 4, 8, 12. Copy = shown sentence + technical block (`savePrompt`). Red line: never a real login QR on the site.
- QA URLs: `?qa=notready|own|pro|nowallet|copied|timeout|confirmed|cert|unpublished|error`, `?lang=vi`.

## Worker
- Routes in 2 places, keep in sync: `pickView` (`App.tsx`) and `VALID_PATH` (`worker/index.ts`).
- Free gas `/api/claim` 0.00025 BNB, two pools (`worker/gate.ts`): Agent ID pool (wallet 0 BNB, 10/day, relayer `0x3d7e23d7185AA76A68e238608DDa3fb7F6AED0fE`) and lesson pool (ID holder under 0.0002 BNB, 20/day, relayer `0x49CBB7477b163F4613f08995E1dE61a502b2A43c`). Telegram warns when empty; owner tops up.
- 2026-12-14: owner had both pools drained to 0.00152 BNB (5 sends each); surplus went to 0xhieu.ai. Do not top up unless the owner asks.
- `/status` + `/api/status`: Durable Object alarm (`worker/clock.ts`) reads logs every 5 min into KV `GAS` key `status`. More than 295,000 blocks behind = stops; rescan and update the seed in `worker/status.ts`.
- Giveaway list: `cd web && npx tsx scripts/certified-wallets.ts <bookId>`. Never trust old `getLogs` from publicnode.

## Next
1. Owner reads course 3 on a phone (2026-12-12: ELI12 rewrite, risk per asset type on page 9, quiz 5, page 11, certificate redesign are live; owner "tạm hài lòng"), signs it once with 0xhieu.ai, then turns Developer Mode off.
2. Owner: test-sign course 4 too (see above) before turning Developer Mode off.
2b. Verify the VN deposit-insurance cap (350 million VND per person per bank, Thông tư 05/2026/TT-NHNN, from 2026-07-13, page 9) against the official circular; only press articles were read. No verified VN bank-failure example yet (owner mentioned "SGB", probably SCB): do not add one unchecked.
3. Untested: Binance AI Pro on the save prompt; a real free-gas send under the two pools; full giveaway export.
4. Course 1 page 4 sign-in has no screenshots.
5. Design: Reading lessons, nav states, Courses rows reviewed by owner 2026-12-12. Certificate redesigned 2026-12-12 (recipient + course anchored bottom-left, address in two even lines, VI date 12/12/2026, course title one step bigger); ds-check 0 issues on `/course/3/12?qa=cert&lang=vi`, PNG checked; not checked: `/certificate` with a real wallet. Calculator inputs still reset on reload (language and right quiz answers are saved).

## Gotchas
- Check `git status` first, stage files by name. `docs/certified-wallets.csv` and `docs/lessons-*.md` are deliberately left uncommitted.
- Source files use CRLF. Owner wants screenshots before "done"; deploy after verified changes without asking.
- Design: **Swiss** site + **Reading** lessons (owner 2026-12-11: Magazine was too big and sharp; Reading = Swiss bones, calm type). `src/ds/web.css` = copy of DS v12 `web.css`. Lessons: article + pager `data-ds-style="reading"`, one 680 column, small "LEARN · 03" label, title + grey lead, sections with a grey hairline and the course 3 number as a small label (`data-n`, `H3` in Pages3), steps with a small mist number chip, grey boxes, corners 6, yellow marker for results. Lesson CSS = block "Lessons: Reading style" in `styles.css`. Desktop lesson list removed (dots + Contents dialog). Header is sticky (owner 2026-12-12). Nav: active = black underline, hover = yellow box, language = plain link ("Tiếng Việt"/"English"). One 48px (phone 32) gap under the header on every page. Courses rows = number | label + title + one line | one button. /certificate shows a picture per finished course (canvas PNG, `useCertDraw`), nothing for unfinished ones. Logo excluded from the hover rule. 39 pages 0 ds-check issues 2026-12-11. Keep the hover rule last in `styles.css`.
- `scripts/og.html` (share image) is still Swiss; `public/og.png` not redrawn.
- Headless Chrome for tall phone pages (`web/scripts/shot.mjs`).
- Foundry `~/bin/forge.exe`. Keys in `D:\Codes\.secrets\keys.env` (`ETHERSCAN`, `ACADEMY_CLAIM_RELAYER_KEY`).
