// The free-gas limits. One Durable Object, so requests are counted one at a time: KV is eventually consistent and a
// burst of parallel requests could all read "0 used" and pass.
export const DAILY_CAP = 10;
export const IP_DAILY_CAP = 1;

export class GasGate {
  constructor(private state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const { op, day, ip, address } = (await request.json()) as { op: "reserve" | "release"; day: string; ip: string; address: string };
    const a = `a:${address.toLowerCase()}`, d = `d:${day}`, i = `i:${day}:${ip}`;
    // Only storage calls inside the transaction: nothing else can slip in between the read and the write.
    const result = await this.state.storage.transaction(async (tx) => {
      const today = (await tx.get<number>(d)) ?? 0, mine = (await tx.get<number>(i)) ?? 0;
      if (op === "release") { // the send failed: free the address and the network, keep the daily count so the day's cap stays hard
        await tx.delete(a);
        await tx.put(i, Math.max(0, mine - 1));
        return { result: "ok", today };
      }
      if (await tx.get(a)) return { result: "already", today };
      if (today >= DAILY_CAP) return { result: "cap", today };
      if (mine >= IP_DAILY_CAP) return { result: "limit", today };
      await tx.put(a, day);
      await tx.put(d, today + 1);
      await tx.put(i, mine + 1);
      return { result: "ok", today: today + 1 };
    });
    return Response.json(result);
  }
}
