# HANDOFF history moved out on 2026-11-29 (outdated; do not load by default)

## Beginner rework (deployed 2026-11-28, Worker version 490842ab)
- Goal (owner): a non-technical person can finish both courses. Owner rejected wall-of-text pages and the word "Terminal".
- `views/Art.tsx` = drawn pictures (no screenshots): `Step` (where: computer / phone / AI chat + "Example picture"), `Need` (get ready), `Help` (Stuck? fold-outs), `Chat`, `Phone`, `Window`, `CodeMatch` (green same / red different), `Flow`, `Meter`, `Rows`, `Preview` (save: send → preview → "confirm" → saved), `Note`. CSS block `/* Drawn lesson pictures */` in `styles.css`.
- `Pages.tsx` shared: `Ask` (prompt + drawn AI reply + Right result), `SaveStep`, `SaveHelp` (351802, execution reverted, no gas, PENDING_CONFIRMATION, 351803, lost certificate → /certificate). Used by both courses.
- Course 1 p3: chips now "Easiest" (AI Pro) / "If you code" (own AI) + "New to this? pick AI Pro". p4 own: install = paste a sentence to Claude Code / Codex / Gemini CLI (web ChatGPT/Gemini can't). "AI tokens" explained as usage credits, not crypto.
- AI replies in pictures come from a real run on 2026-11-28 (Claude Code + skill 1.15 / baw 1.12.0, owner's wallet, read-only): addresses = 11 EVM networks + Solana (old text listing 6 was wrong, fixed); limits 50k/DeFi 5k/Prediction 5k off/x402 20/Dev 1k; quote 0.0001 BNB ≈ 0.0551 USDT; history has fee; approvals none; tx-lock UNLOCKED. Sign-in link opens web3.binance.com "Đăng nhập Ví Agentic" QR page; pairing code is hex (e.g. 955b11). Don't put a real login QR on the site (red line).
- baw is signed in on the PC (session to ~2026-11-30): `"$(npm prefix -g)/baw"`, skill in `~/.agents/skills/binance-agentic-wallet`.

## Courses (deployed 2026-11-24, Worker version cadd613f)
- Every course (code still says `book`): 12 pages = 6 pairs, odd page = learn, even = practice. Reader = Swiss magazine: contents list left, ONE page at a time (desktop and phone), pages scroll; no flip/fit/flying cover since 2026-11-24. VI = owner's approved copy; EN = translation. A book = `BookContent` (`saves` masks, page names, pages); `Reader.tsx` is shared.
- Course 1: page 3 picks `track` (`own` default / `pro`, localStorage `academy.track`) for pages 4 and 6. Page 7: one "Enter wallet" button (saves the wallet, asks for gas). One save at page 12 (0xFFF).
- Course 2: no track, no gas page; uses the saved wallet (address box at the save if missing). Saves at pages 4, 8, 12 (0x00F, 0x0FF, 0xFFF; the contract keeps bits already saved). Saves 1-2 show no "waiting" status after copy (owner's spec); once on-chain they show "Already saved".
- Save points check the chain first: pages already saved = "Already saved" (no prompt; the contract reverts NothingNew), wallet without Agent ID = warning (contract reverts NoAgentId). The prompt also tells the AI to explain "execution reverted" in plain words.
- Copy prompt = shown sentence + hidden technical block (`savePrompt` in `books.ts`). After the last save is copied the site polls every 5 s for 5 min; full mask = `CertPopup.tsx` opens (.ai name typed by the learner, display only; Save image = PNG; Share on X = intent + `/certificate/<id>/0x…`).
- Next / Space / → next page (desktop top bar hint: "Page 3 / 12 · Space → next"); Shift+Space / ← back. Phone: sticky bottom bar (Previous / Contents / Next).
- Look: Swiss Editorial (`styles.css` = one file, ends with the Swiss type map). One certificate poster (`CertArt.tsx`) for popup, share page and PNG. No book covers. ds-check: 0 issues on 8 pages (2026-11-24).
- QA URLs: `?qa=own|pro|nowallet|copied|timeout|confirmed|cert|unpublished|error`, `?lang=vi`.

## Certificate page fix (2026-11-28, deployed, Worker version 03d731b6)
Share page: name = any text up to 40 chars (same as popup; before, non-`.ai` input was silently ignored); added Download (PNG). Checked in local preview on desktop; phone not checked. On the PC, `wrangler deploy` now works with wrangler's own login (`~/.claude/secrets.env` does not exist there).

## Next
- Beginner rework open items: phone-app screens are still guesses ("Box 1/2/3" on Secure Auto Sign, Developer Mode toggle, Agent ID banner, code compare); owner to send phone screenshots (mask the address). The install sentence on course 1 p4 is untested. Owner should skim the new VI copy. Not looked at by eye: EN pages and phone layout of new pages (overflow checked: none). Best test: a non-technical person does course 1 unaided.
0. Check the `/status` counter caught up: `/api/status` `block` within ~2,000 of the chain head. Then run the giveaway script once (only its "counter behind" stop has been tested, not a full export).
1. Tested 2026-11-24 with 0xhieu.ai: course 2 EN saves end to end; all practice prompts (EN + VI) match "Right result"; all 8 save prompts (EN + VI) carry the right mask/calldata. Untested: a real save from a fresh wallet in VI, and whether Binance AI Pro follows the save prompt (it contains `baw` commands).
2. Open owner question: labels say LEARN/PRACTICE by page position, so course 1 page 2 says PRACTICE but is theory. Neutral "PAGE 02"?
3. Top up the relayer when low (`baw wallet send` only sends to addresses in the Binance app address book).
4. Get >= 30 Agent ID holders saving; submit by 2026-12-09 08:00 UTC.

