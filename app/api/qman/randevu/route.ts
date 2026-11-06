import { NextResponse, type NextRequest } from "next/server";
import {
  cleanCustomerName,
  cleanNote,
  cleanPhone,
  findService,
  formatPhone,
  isBookable,
  isDateString,
} from "@/lib/qman";
import { cancel, capacity, getBooking, occupancy, rateLimited, reserve, tokenMatches } from "@/lib/qman-store";
import { redisEnabled } from "@/lib/redis";

/**
 * POST   /api/qman/randevu  { hizmet, tarih, saat, ad, telefon, not }  → randevu oluşturur
 * GET    /api/qman/randevu?id=&token=                                 → randevu bilgisi (müşteri)
 * DELETE /api/qman/randevu?id=&token=                                 → randevuyu iptal eder (müşteri)
 */

export const dynamic = "force-dynamic";

const ipOf = (req: NextRequest) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "bilinmiyor";

function publicView(b: { id: string; serviceName: string; date: string; time: string; minutes: number; name: string }) {
  return { id: b.id, hizmet: b.serviceName, tarih: b.date, saat: b.time, dakika: b.minutes, ad: b.name };
}

export async function POST(req: NextRequest) {
  if (!redisEnabled()) return NextResponse.json({ enabled: false }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 4000) return NextResponse.json({ error: "İstek çok büyük" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const service = findService(body.hizmet);
  const date = body.tarih;
  const time = typeof body.saat === "string" ? body.saat : "";
  const name = cleanCustomerName(body.ad);
  const phone = cleanPhone(body.telefon);
  const note = cleanNote(body.not);

  if (!service) return NextResponse.json({ error: "Hizmet seçin" }, { status: 400 });
  if (!isDateString(date)) return NextResponse.json({ error: "Tarih seçin" }, { status: 400 });
  if (!name) return NextResponse.json({ error: "Adınızı yazın (2-40 harf)" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "Geçerli bir cep telefonu yazın (05xx xxx xx xx)" }, { status: 400 });

  try {
    if (await rateLimited(ipOf(req), "randevu", 6, 600)) {
      return NextResponse.json({ error: "Çok fazla deneme yapıldı, birkaç dakika sonra tekrar deneyin" }, { status: 429 });
    }
    if (!isBookable(date, time, service.minutes, await occupancy(date), capacity())) {
      return NextResponse.json({ error: "Bu saat artık uygun değil, başka bir saat seçin" }, { status: 409 });
    }
    const result = await reserve({
      serviceId: service.id,
      serviceName: service.name,
      minutes: service.minutes,
      date,
      time,
      name,
      phone,
      note,
    });
    if (!result.ok) {
      const error =
        result.reason === "telefon"
          ? "Bu numarayla o gün için zaten randevu var. Değişiklik için bizi arayın."
          : "Bu saat az önce doldu, başka bir saat seçin";
      return NextResponse.json({ error }, { status: 409 });
    }
    const b = result.booking;
    return NextResponse.json({ ok: true, token: b.token, telefon: formatPhone(b.phone), ...publicView(b) });
  } catch (err) {
    console.error("qman randevu POST", err);
    return NextResponse.json({ error: "Randevu kaydedilemedi, lütfen telefonla ulaşın" }, { status: 502 });
  }
}

async function findOwned(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const token = req.nextUrl.searchParams.get("token");
  const booking = await getBooking(id);
  return booking && tokenMatches(booking, token) ? booking : null;
}

export async function GET(req: NextRequest) {
  if (!redisEnabled()) return NextResponse.json({ enabled: false }, { status: 503 });
  try {
    const booking = await findOwned(req);
    if (!booking) return NextResponse.json({ error: "Randevu bulunamadı ya da iptal edilmiş" }, { status: 404 });
    return NextResponse.json(publicView(booking), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("qman randevu GET", err);
    return NextResponse.json({ error: "Randevu alınamadı" }, { status: 502 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!redisEnabled()) return NextResponse.json({ enabled: false }, { status: 503 });
  try {
    if (await rateLimited(ipOf(req), "iptal", 10, 600)) {
      return NextResponse.json({ error: "Çok fazla deneme yapıldı" }, { status: 429 });
    }
    const booking = await findOwned(req);
    if (!booking || !(await cancel(booking))) {
      return NextResponse.json({ error: "Randevu bulunamadı ya da zaten iptal edilmiş" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("qman randevu DELETE", err);
    return NextResponse.json({ error: "İptal edilemedi, lütfen telefonla ulaşın" }, { status: 502 });
  }
}
