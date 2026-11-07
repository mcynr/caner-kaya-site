/**
 * Q Man Hair Club (Ordu) — işletme bilgileri ve randevu saat hesabı.
 *
 * Bu dosya hem sunucuda (API) hem tarayıcıda (randevu formu) kullanılır.
 * Fiyat, saat ve hizmet değişiklikleri sadece buradan yapılır.
 */

export const QMAN = {
  name: "Q Man Hair Club",
  shortName: "Q MAN",
  city: "Ordu",
  phoneDisplay: "0540 006 52 53",
  phoneE164: "+905400065253",
  whatsapp: "905400065253",
  instagram: "https://www.instagram.com/qmanhairclubordu/",
  instagramHandle: "@qmanhairclubordu",
  googleMaps: "https://share.google/ZDnEABLeqWVUnqQ1B",
  address: {
    street: "Karşıyaka, Atatürk Blv. 364/A",
    postalCode: "52000",
    district: "Altınordu",
    city: "Ordu",
    full: "Karşıyaka, Atatürk Blv. 364/A, 52000 Altınordu/Ordu",
  },
  rating: { value: 4.8, count: 16 },
} as const;

export const MAPS_QUERY = encodeURIComponent(`${QMAN.name}, ${QMAN.address.full}`);
export const MAPS_DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`;
export const MAPS_EMBED = `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`;

export type Service = {
  id: string;
  name: string;
  description: string;
  /** dakika; SLOT_MINUTES'in katı olmalı */
  minutes: number;
  /** TL; bilinmiyorsa null bırakın, sitede fiyat gösterilmez */
  price: number | null;
};

export const SERVICES: Service[] = [
  {
    id: "sac-kesimi",
    name: "Saç Kesimi",
    description: "Yüz hattına ve saç yapına göre makas ya da makine kesim. Yıkama ve şekillendirme ile tamamlanır.",
    minutes: 30,
    price: null,
  },
  {
    id: "sakal",
    name: "Sakal Tasarımı",
    description: "Sakal kesimi, ustura ile kontur ve sıcak havlu. Keskin hatlar, temiz bir bitiş.",
    minutes: 30,
    price: null,
  },
  {
    id: "sac-sakal",
    name: "Saç & Sakal",
    description: "Saç kesimi ve sakal tasarımı bir arada. En çok tercih edilen paket.",
    minutes: 60,
    price: null,
  },
  {
    id: "cocuk",
    name: "Çocuk Saç Kesimi",
    description: "Minik misafirlerimiz için sabırlı, özenli ve hızlı kesim.",
    minutes: 30,
    price: null,
  },
  {
    id: "boya",
    name: "Saç Boyama",
    description: "Beyaz kapatma, ton düzeltme ya da tamamen yeni bir renk. Saç tipine uygun ürünlerle.",
    minutes: 90,
    price: null,
  },
  {
    id: "duzlestirme",
    name: "Saç Düzleştirme",
    description: "Kabarık ve dalgalı saçlar için kalıcı düzlük ve kolay şekil alan bir görünüm.",
    minutes: 90,
    price: null,
  },
  {
    id: "bakim",
    name: "Yıkama & Bakım",
    description: "Şampuan, saç kremi ve masajla saç derisini rahatlatan bakım.",
    minutes: 30,
    price: null,
  },
];

export const SLOT_MINUTES = 30;
/** Kaç gün sonrasına kadar randevu alınabilir */
export const BOOKING_DAYS = 14;
/** Şu andan en az kaç dakika sonrası için randevu alınabilir */
export const MIN_LEAD_MINUTES = 30;

/**
 * Çalışma saatleri, haftanın gününe göre (0 = Pazar … 6 = Cumartesi).
 * null = kapalı. Saatler "SS:DD" biçiminde; kapanış saatine kadar bitmeyen randevu verilmez.
 */
export const HOURS: (null | { open: string; close: string })[] = [
  null, // Pazar (Instagram'daki bilgiye göre)
  { open: "09:00", close: "21:00" },
  { open: "09:00", close: "21:00" },
  { open: "09:00", close: "21:00" },
  { open: "09:00", close: "21:00" },
  { open: "09:00", close: "21:00" },
  { open: "09:00", close: "21:00" },
];

export const DAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
export const DAY_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

/** Çalışma saatlerini "Pzt–Cmt 09:00–20:00 · Pazar kapalı" gibi gruplar. */
export function hoursSummary(): { days: string; time: string }[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const groups: { from: number; to: number; time: string }[] = [];
  for (const d of order) {
    const h = HOURS[d];
    const time = h ? `${h.open}–${h.close}` : "Kapalı";
    const last = groups[groups.length - 1];
    if (last && last.time === time) last.to = d;
    else groups.push({ from: d, to: d, time });
  }
  return groups.map((g) => ({
    days: g.from === g.to ? DAY_NAMES[g.from] : `${DAY_SHORT[g.from]}–${DAY_SHORT[g.to]}`,
    time: g.time,
  }));
}

// ---------- Zaman (Türkiye: sabit UTC+3) ----------

const TR_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Türkiye saatine göre { date: "YYYY-MM-DD", minutes: gün içindeki dakika } */
export function istanbulNow(nowMs = Date.now()): { date: string; minutes: number } {
  const d = new Date(nowMs + TR_OFFSET_MS);
  return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function toHHMM(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function isDateString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "7 Kasım Cumartesi" */
export function formatDateLong(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${DAY_NAMES[d.getUTCDay()]}`;
}

/** Randevu alınabilecek günler (bugün dahil, kapalı günler de listelenir) */
export function bookingDates(nowMs = Date.now()): string[] {
  const today = istanbulNow(nowMs).date;
  return Array.from({ length: BOOKING_DAYS }, (_, i) => addDays(today, i));
}

export function findService(id: unknown): Service | undefined {
  return typeof id === "string" ? SERVICES.find((s) => s.id === id) : undefined;
}

/** Bir randevunun kapladığı yarım saatlik dilimler: ["09:00", "09:30"] */
export function slotsCovered(start: string, minutes: number): string[] {
  const s = toMinutes(start);
  return Array.from({ length: Math.ceil(minutes / SLOT_MINUTES) }, (_, i) => toHHMM(s + i * SLOT_MINUTES));
}

export type TimeOption = { time: string; available: boolean };

/**
 * Bir gün için seçilebilecek başlangıç saatleri.
 * occupancy: dilim → o dilimdeki randevu sayısı; capacity: aynı anda alınabilecek randevu (koltuk) sayısı.
 */
export function dayOptions(
  date: string,
  serviceMinutes: number,
  occupancy: Record<string, number> = {},
  capacity = 1,
  nowMs = Date.now(),
): TimeOption[] {
  const hours = HOURS[weekday(date)];
  if (!hours) return [];
  const now = istanbulNow(nowMs);
  if (date < now.date) return [];

  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  const earliest = date === now.date ? now.minutes + MIN_LEAD_MINUTES : -1;

  const options: TimeOption[] = [];
  for (let t = open; t + serviceMinutes <= close; t += SLOT_MINUTES) {
    if (t < earliest) continue;
    const time = toHHMM(t);
    const free = slotsCovered(time, serviceMinutes).every((slot) => (occupancy[slot] ?? 0) < capacity);
    options.push({ time, available: free });
  }
  return options;
}

/** Seçilen saat o gün için geçerli ve boş mu (sunucu doğrulaması) */
export function isBookable(
  date: string,
  time: string,
  serviceMinutes: number,
  occupancy: Record<string, number>,
  capacity: number,
  nowMs = Date.now(),
): boolean {
  if (!isDateString(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  if (!bookingDates(nowMs).includes(date)) return false;
  return dayOptions(date, serviceMinutes, occupancy, capacity, nowMs).some((o) => o.time === time && o.available);
}

/** Şu an açık mı? Kapalıysa bir sonraki açılış. */
export function openStatus(nowMs = Date.now()): { open: boolean; label: string } {
  const now = istanbulNow(nowMs);
  const today = HOURS[weekday(now.date)];
  if (today && now.minutes >= toMinutes(today.open) && now.minutes < toMinutes(today.close)) {
    return { open: true, label: `Şu an açık · ${today.close}'e kadar` };
  }
  for (let i = 0; i < 8; i++) {
    const date = addDays(now.date, i);
    const h = HOURS[weekday(date)];
    if (!h) continue;
    if (i === 0 && now.minutes >= toMinutes(h.open)) continue;
    const when = i === 0 ? "bugün" : i === 1 ? "yarın" : DAY_NAMES[weekday(date)];
    return { open: false, label: `Şu an kapalı · Açılış ${when} ${h.open}` };
  }
  return { open: false, label: "Şu an kapalı" };
}

// ---------- Form doğrulama ----------

/** "0540 006 52 53", "+90 540…", "540…" → "5400065253"; geçersizse null */
export function cleanPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  return /^5\d{9}$/.test(digits) ? digits : null;
}

export function formatPhone(digits: string): string {
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

export function cleanCustomerName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 40) return null;
  return NAME_PATTERN.test(name) ? name : null;
}

// Harf (Türkçe dahil), boşluk, nokta, kesme işareti, tire
const NAME_PATTERN = new RegExp("^[\\p{L} .'-]+$", "u");

export function cleanNote(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, 200);
}

/**
 * Site içi sayfa bağlantısı. Site kendi adresinde açıldıysa (middleware.ts) "/randevu",
 * Caner Kaya sitesi altında açıldıysa "/qman/randevu" döner. Sadece tarayıcıda doğru sonuç verir.
 */
export function qmanHref(path: "" | "/randevu" | "/yonetim" = ""): string {
  const underQman = typeof window === "undefined" || window.location.pathname.startsWith("/qman");
  const href = (underQman ? "/qman" : "") + path;
  return href === "" ? "/" : href;
}

/** WhatsApp'a hazır mesajla giden bağlantı */
export function whatsappLink(text: string): string {
  return `https://wa.me/${QMAN.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function bookingMessage(b: { name: string; service: string; date: string; time: string; phone?: string; note?: string }): string {
  const lines = [
    `Merhaba, ${QMAN.name} için randevu:`,
    `• Ad: ${b.name}`,
    `• Hizmet: ${b.service}`,
    `• Tarih: ${formatDateLong(b.date)}, ${b.time}`,
  ];
  if (b.phone) lines.push(`• Telefon: ${b.phone}`);
  if (b.note) lines.push(`• Not: ${b.note}`);
  return lines.join("\n");
}
