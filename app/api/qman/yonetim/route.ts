import { NextResponse, type NextRequest } from "next/server";
import { formatPhone, isDateString } from "@/lib/qman";
import { adminPasswordMatches, bookingsOn, cancel, capacity, getBooking, rateLimited } from "@/lib/qman-store";
import { redisEnabled } from "@/lib/redis";

/**
 * İşletme paneli. Şifre "x-qman-sifre" başlığında gelir (Vercel'de QMAN_YONETIM_SIFRE).
 *   GET    /api/qman/yonetim?tarih=YYYY-MM-DD  → o günün randevuları
 *   DELETE /api/qman/yonetim?id=<id>           → randevuyu iptal eder
 */

export const dynamic = "force-dynamic";

async function authorize(req: NextRequest): Promise<NextResponse | null> {
  if (!redisEnabled()) return NextResponse.json({ error: "Veritabanı bağlı değil" }, { status: 503 });
  if (!process.env.QMAN_YONETIM_SIFRE) {
    return NextResponse.json({ error: "Yönetim şifresi ayarlanmamış (QMAN_YONETIM_SIFRE)" }, { status: 503 });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "bilinmiyor";
  if (await rateLimited(ip, "yonetim", 60, 300)) {
    return NextResponse.json({ error: "Çok fazla deneme yapıldı" }, { status: 429 });
  }
  if (!adminPasswordMatches(req.headers.get("x-qman-sifre"))) {
    return NextResponse.json({ error: "Şifre yanlış" }, { status: 401 });
  }
  return null;
}

export async function GET(req: NextRequest) {
  try {
    const denied = await authorize(req);
    if (denied) return denied;
    const date = req.nextUrl.searchParams.get("tarih");
    if (!isDateString(date)) return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
    const list = await bookingsOn(date);
    return NextResponse.json(
      {
        koltuk: capacity(),
        randevular: list.map((b) => ({
          id: b.id,
          saat: b.time,
          dakika: b.minutes,
          hizmet: b.serviceName,
          ad: b.name,
          telefon: formatPhone(b.phone),
          not: b.note,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("qman yonetim GET", err);
    return NextResponse.json({ error: "Randevular alınamadı" }, { status: 502 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const denied = await authorize(req);
    if (denied) return denied;
    const booking = await getBooking(req.nextUrl.searchParams.get("id") ?? "");
    if (!booking || !(await cancel(booking))) {
      return NextResponse.json({ error: "Randevu bulunamadı" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("qman yonetim DELETE", err);
    return NextResponse.json({ error: "İptal edilemedi" }, { status: 502 });
  }
}
