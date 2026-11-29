// The two free-gas pools and their limits (owner 2026-11-29). Each pool has its own relayer wallet, so draining one
// never touches the other. One Durable Object counts requests one at a time: KV is eventually consistent and a burst
// of parallel requests could all read "0 used" and pass.
export const POOLS = {
  /** For wallets WITHOUT an Agent ID (gas to claim one). Anyone can ask, so the limits are tight; if drained it just stops. */
  claim: { dailyCap: 10, ipCap: 1 },
  /** For Agent ID holders with a nearly empty wallet (gas to save lessons). */
  learn: { dailyCap: 20, ipCap: 5 },
} as const;
export type Pool = keyof typeof POOLS;

export class GasGate {
  constructor(private state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const { op, pool, day, ip, address } = (await request.json()) as { op: "reserve" | "release"; pool: Pool; day: string; ip: string; address: string };
    const { dailyCap, ipCap } = POOLS[pool];
    const a = `${pool}:a:${address.toLowerCase()}`, d = `${pool}:d:${day}`, i = `${pool}:i:${day}:${ip}`;
    // Only storage calls inside the transaction: nothing else can slip in between the read and the write.
    const result = await this.state.storage.transaction(async (tx) => {
      const today = (await tx.get<number>(d)) ?? 0, mine = (await tx.get<number>(i)) ?? 0;
      if (op === "release") { // the send failed: free the address and the network, keep the daily count so the day's cap stays hard
        await tx.delete(a);
        await tx.put(i, Math.max(0, mine - 1));
        return { result: "ok", today };
      }
      if (await tx.get(a)) return { result: "already", today };
      if (today >= dailyCap) return { result: "cap", today };
      if (mine >= ipCap) return { result: "limit", today };
      await tx.put(a, day);
      await tx.put(d, today + 1);
      await tx.put(i, mine + 1);
      return { result: "ok", today: today + 1 };
    });
    return Response.json(result);
  }
}
