// POST /api/claim { address } -> the relayer wallet sends free gas straight to `address`.
// No faucet contract. Two pools, each with its own relayer wallet (limits in worker/gate.ts), picked by whether the
// address holds an Agent ID. "claim" pool (no Agent ID): only a wallet with 0 BNB. "learn" pool (Agent ID holder):
// only a wallet under 0.0002 BNB. Each address gets at most one send from each pool.
// RELAYER_KEY (learn) and CLAIM_RELAYER_KEY (claim) live only in Worker secrets (copies in D:\Codes\.secrets\keys.env).
import { createPublicClient, createWalletClient, fallback, http, isAddress, parseAbi, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { bsc } from "viem/chains";
import { POOLS, type Pool } from "../../worker/gate";

interface Env { RELAYER_KEY: string; CLAIM_RELAYER_KEY: string; GAS: KVNamespace; GATE: DurableObjectNamespace; TG_BOT_TOKEN?: string; TG_CHAT_ID?: string }

const AGENT_ID = "0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F";
const nftAbi = parseAbi(["function balanceOf(address) view returns (uint256)"]);
const RPCS = ["https://bsc-dataseed.binance.org", "https://bsc-rpc.publicnode.com"]; // the second answers if the first rate-limits
const transport = () => fallback(RPCS.map((u) => http(u)));
const SEND_WEI = 250000000000000n; // 0.00025 BNB: claiming the Agent ID (at least 0.0001) plus every lesson save
const LOW_WEI = 200000000000000n; // learn pool: wallets with 0.0002 BNB or more don't need it
const NAME: Record<Pool, string> = { claim: "Agent ID pool", learn: "lesson pool" };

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
  if (!env.GAS || !env.GATE) return json({ status: "error", error: "Free gas isn't set up yet." }, 503);

  const pub = createPublicClient({ chain: bsc, transport: transport() });
  const [ids, balance] = await Promise.all([
    pub.readContract({ address: AGENT_ID, abi: nftAbi, functionName: "balanceOf", args: [address] }),
    pub.getBalance({ address }),
  ]);
  const pool: Pool = ids === 0n ? "claim" : "learn";
  const relayerKey = pool === "claim" ? env.CLAIM_RELAYER_KEY : env.RELAYER_KEY;
  if (!relayerKey) return json({ status: "error", error: "Free gas isn't set up yet." }, 503);
  // "sent:" = the lesson pool, including every send made before there were two pools.
  const key = `${pool === "claim" ? "sent-id" : "sent"}:${address.toLowerCase()}`;
  if (await env.GAS.get(key)) return json({ status: "already" });
  if (pool === "claim" ? balance > 0n : balance >= LOW_WEI) return json({ status: "enough", balance: fmt(balance) });

  const account = privateKeyToAccount(relayerKey as Hex);
  const relayer = await pub.getBalance({ address: account.address });
  if (relayer < SEND_WEI * 2n) {
    const warned = `warned:${pool}:${new Date().toISOString().slice(0, 10)}`; // one warning a day, however many people ask
    if (!(await env.GAS.get(warned))) {
      await env.GAS.put(warned, "1", { expirationTtl: 3 * 86400 });
      await telegram(env, `${NAME[pool]} is OUT of BNB (${fmt(relayer)} BNB).${pool === "learn" ? " Learners get nothing, top up" : " It stays off unless you top up"} ${account.address}`);
    }
    return json({ status: "out" });
  }

  const utcDay = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const gate = async (op: "reserve" | "release") => {
    const res = await env.GATE.get(env.GATE.idFromName("gas")).fetch("https://gate/", { method: "POST", body: JSON.stringify({ op, pool, day: utcDay, ip, address }) });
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
    await telegram(env, `sent ${fmt(SEND_WEI)} BNB gas to ${short(address)} (${NAME[pool]}, ${slot.today}/${POOLS[pool].dailyCap} today). Pool left ${fmt(left)} BNB (~${String(left / SEND_WEI)} sends). https://bscscan.com/tx/${txHash}`);
    return json({ status: "sent", txHash, amount: fmt(SEND_WEI) });
  } catch {
    await env.GAS.delete(key);
    await gate("release");
    return json({ status: "error", error: "Couldn't send right now. Try again in a minute." }, 502);
  }
};
