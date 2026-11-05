import { NextResponse, type NextRequest } from "next/server";
import { cleanId, cleanName, replay, weekKey } from "@/lib/blok";
import { pipeline, redisEnabled } from "@/lib/redis";

/**
 * Blok Ustası sıralaması.
 *   GET  /api/blok?id=<oyuncu>  → haftalık ve tüm zamanlar ilk 20, oyuncunun sırası
 *   POST /api/blok              → { id, name, moves } skor gönder (sunucu hamlelerden yeniden hesaplar)
 *                                 { id, name }        sadece adı değiştir
 */

export const dynamic = "force-dynamic";

const TOP = 20;
const ALL_KEY = "blok:tum";
const NAMES_KEY = "blok:adlar";
const weekBoard = (wk: string) => `blok:hafta:${wk}`;

type Row = { rank: number; name: string; score: number; me: boolean };

/** ZREVRANGE ... WITHSCORES sonucunu [id, skor] çiftlerine çevirir. */
function pairs(raw: unknown): [string, number][] {
  const list = Array.isArray(raw) ? (raw as string[]) : [];
  const out: [string, number][] = [];
  for (let i = 0; i + 1 < list.length; i += 2) out.push([list[i], Number(list[i + 1])]);
  return out;
}

async function board(id: string | null) {
  const wk = weekBoard(weekKey());
  const cmds: (string | number)[][] = [
    ["ZREVRANGE", wk, 0, TOP - 1, "WITHSCORES"],
    ["ZREVRANGE", ALL_KEY, 0, TOP - 1, "WITHSCORES"],
  ];
  if (id) {
    cmds.push(["ZREVRANK", wk, id], ["ZSCORE", wk, id], ["ZREVRANK", ALL_KEY, id], ["ZSCORE", ALL_KEY, id]);
  }
  const res = await pipeline(cmds);
  const week = pairs(res[0]);
  const all = pairs(res[1]);

  const ids = [...new Set([...week, ...all].map(([pid]) => pid))];
  const names = ids.length ? ((await pipeline([["HMGET", NAMES_KEY, ...ids]]))[0] as (string | null)[]) : [];
  const nameOf = new Map(ids.map((pid, i) => [pid, names[i] ?? "Oyuncu"]));

  const rows = (list: [string, number][]): Row[] =>
    list.map(([pid, score], i) => ({ rank: i + 1, name: nameOf.get(pid) ?? "Oyuncu", score, me: pid === id }));

  const rankOf = (rank: unknown, score: unknown) =>
    rank === null || rank === undefined ? null : { rank: Number(rank) + 1, score: Number(score) };

  return {
    enabled: true,
    week: rows(week),
    all: rows(all),
    me: id ? { week: rankOf(res[2], res[3]), all: rankOf(res[4], res[5]) } : null,
  };
}

/** Aynı IP'den dakikada en fazla 20 gönderim. */
async function rateLimited(req: NextRequest): Promise<boolean> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "bilinmiyor";
  const key = `blok:limit:${ip}`;
  const [count] = (await pipeline([["INCR", key], ["EXPIRE", key, 60]])) as number[];
  return count > 20;
}

export async function GET(req: NextRequest) {
  if (!redisEnabled()) return NextResponse.json({ enabled: false });
  try {
    const id = cleanId(req.nextUrl.searchParams.get("id"));
    return NextResponse.json(await board(id), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("blok GET", err);
    return NextResponse.json({ enabled: true, error: "Sıralama şu an alınamadı" }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  if (!redisEnabled()) return NextResponse.json({ enabled: false }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 200_000) return NextResponse.json({ error: "İstek çok büyük" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const id = cleanId(body.id);
  const name = cleanName(body.name);
  if (!id) return NextResponse.json({ error: "Geçersiz oyuncu" }, { status: 400 });
  if (!name) return NextResponse.json({ error: "Ad 2-16 karakter olmalı (harf, rakam, boşluk)" }, { status: 400 });

  try {
    if (await rateLimited(req)) {
      return NextResponse.json({ error: "Çok sık gönderim, biraz bekle" }, { status: 429 });
    }

    const cmds: (string | number)[][] = [["HSET", NAMES_KEY, id, name]];
    let score: number | null = null;

    if (body.moves !== undefined) {
      const result = replay(body.moves);
      if (!result.ok) return NextResponse.json({ error: result.error }, { status: 422 });
      score = result.score;
      if (typeof body.score === "number" && body.score !== score) {
        return NextResponse.json({ error: "Skor hamlelerle uyuşmuyor" }, { status: 422 });
      }
      const wk = weekBoard(weekKey());
      // GT: sadece önceki en iyi skordan yüksekse güncelle
      cmds.push(["ZADD", wk, "GT", score, id], ["EXPIRE", wk, 60 * 60 * 24 * 21], ["ZADD", ALL_KEY, "GT", score, id]);
    }

    await pipeline(cmds);
    return NextResponse.json({ ok: true, score, ...(await board(id)) });
  } catch (err) {
    console.error("blok POST", err);
    return NextResponse.json({ error: "Skor kaydedilemedi" }, { status: 502 });
  }
}
