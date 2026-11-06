import { NextResponse, type NextRequest } from "next/server";
import { bookingDates, dayOptions, findService, isDateString } from "@/lib/qman";
import { capacity, occupancy } from "@/lib/qman-store";
import { redisEnabled } from "@/lib/redis";

/**
 * GET /api/qman/musait?tarih=YYYY-MM-DD&hizmet=<id>
 *   → { enabled, saatler: [{ time, available }] }
 * Redis bağlı değilse enabled:false döner; site o zaman randevuyu WhatsApp'tan ister.
 */

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const date = params.get("tarih");
  const service = findService(params.get("hizmet"));
  if (!isDateString(date) || !service) {
    return NextResponse.json({ error: "Geçersiz tarih ya da hizmet" }, { status: 400 });
  }
  if (!bookingDates().includes(date)) return NextResponse.json({ enabled: redisEnabled(), saatler: [] });
  if (!redisEnabled()) {
    return NextResponse.json({ enabled: false, saatler: dayOptions(date, service.minutes) });
  }
  try {
    const occ = await occupancy(date);
    return NextResponse.json(
      { enabled: true, saatler: dayOptions(date, service.minutes, occ, capacity()) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("qman musait", err);
    return NextResponse.json({ error: "Boş saatler şu an alınamadı" }, { status: 502 });
  }
}
