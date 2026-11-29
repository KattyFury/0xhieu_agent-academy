// POST /api/claim { address } -> the relayer wallet sends free gas straight to `address`.
// No faucet contract. Rules (owner 2026-11-29): no Agent ID needed (learners need the gas to claim it), only a wallet with
// 0 BNB, once per address, 1 per network per day, DAILY_CAP per UTC day. The limits are counted in worker/gate.ts.
// RELAYER_KEY lives only in a Worker secret (copy in D:\Codes\.secrets\keys.env).
import { createPublicClient, createWalletClient, fallback, http, isAddress, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { bsc } from "viem/chains";
import { DAILY_CAP } from "../../worker/gate";

interface Env { RELAYER_KEY: string; GAS: KVNamespace; GATE: DurableObjectNamespace; TG_BOT_TOKEN?: string; TG_CHAT_ID?: string }

const RPCS = ["https://bsc-dataseed.binance.org", "https://bsc-rpc.publicnode.com"]; // the second answers if the first rate-limits
const transport = () => fallback(RPCS.map((u) => http(u)));
const SEND_WEI = 250000000000000n; // 0.00025 BNB: claiming the Agent ID (at least 0.0001) plus every lesson save

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const fmt = (wei: bigint) => (Number(wei) / 1e18).toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

async function telegram(env: Env, text: string) {
  if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text: `Agent Academy: ${text}`, disable_web_page_preview: true }),
  }).catch(() => {});
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  let address = "";
  try { address = String(((await request.json()) as { address?: string }).address ?? "").trim(); } catch { /* fallthrough */ }
  if (!isAddress(address)) return json({ status: "invalid", error: "That doesn't look like a wallet address." }, 400);
  if (!env.RELAYER_KEY || !env.GAS || !env.GATE) return json({ status: "error", error: "Free gas isn't set up yet." }, 503);
  const key = `sent:${address.toLowerCase()}`;
  if (await env.GAS.get(key)) return json({ status: "already" }); // includes every send made before the gate existed

  const pub = createPublicClient({ chain: bsc, transport: transport() });
  const balance = await pub.getBalance({ address });
  if (balance > 0n) return json({ status: "enough", balance: fmt(balance) });

  const account = privateKeyToAccount(env.RELAYER_KEY as Hex);
  const relayer = await pub.getBalance({ address: account.address });
  if (relayer < SEND_WEI * 2n) {
    await telegram(env, `relayer is OUT of BNB (${fmt(relayer)} BNB), learners get nothing. Top up ${account.address}`);
    return json({ status: "out" });
  }

  const utcDay = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const gate = async (op: "reserve" | "release") => {
    const res = await env.GATE.get(env.GATE.idFromName("gas")).fetch("https://gate/", { method: "POST", body: JSON.stringify({ op, day: utcDay, ip, address }) });
    return (await res.json()) as { result: "ok" | "already" | "cap" | "limit"; today: number };
  };
  // Reserve before sending, so parallel requests can't pass the limits together.
  const slot = await gate("reserve");
  if (slot.result !== "ok") return json({ status: slot.result });
  await env.GAS.put(key, "pending");
  try {
    const wallet = createWalletClient({ account, chain: bsc, transport: transport() });
    const txHash = await wallet.sendTransaction({ to: address, value: SEND_WEI });
    await env.GAS.put(key, txHash);
    const left = relayer - SEND_WEI;
    await telegram(env, `sent ${fmt(SEND_WEI)} BNB gas to ${short(address)} (${slot.today}/${DAILY_CAP} today). Relayer left ${fmt(left)} BNB (~${String(left / SEND_WEI)} sends). https://bscscan.com/tx/${txHash}`);
    return json({ status: "sent", txHash, amount: fmt(SEND_WEI) });
  } catch {
    await env.GAS.delete(key);
    await gate("release");
    return json({ status: "error", error: "Couldn't send right now. Try again in a minute." }, 502);
  }
};
