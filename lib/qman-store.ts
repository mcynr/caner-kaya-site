import { randomBytes, timingSafeEqual } from "node:crypto";
import { pipeline } from "@/lib/redis";
import { slotsCovered } from "@/lib/qman";

/**
 * Q Man randevularının Redis'teki kaydı (sadece sunucuda).
 *
 *   qman:dolu:<tarih>      hash  dilim ("09:30") → o dilimdeki randevu sayısı
 *   qman:gun:<tarih>       set   o günün randevu kimlikleri
 *   qman:r:<id>            json  randevu
 *   qman:tel:<tarih>:<tel> sayaç aynı numaranın o günkü randevu sayısı
 */

export type Booking = {
  id: string;
  token: string;
  serviceId: string;
  serviceName: string;
  minutes: number;
  date: string;
  time: string;
  name: string;
  phone: string;
  note: string;
  createdAt: number;
};

/** Salondaki berber sayısı: aynı saate en fazla bu kadar randevu alınır. */
export const DEFAULT_BARBERS = 4;

/** Aynı anda kaç müşteri alınabilir. Vercel'de QMAN_KOLTUK ile değiştirilebilir. */
export function capacity(): number {
  const n = Number(process.env.QMAN_KOLTUK);
  return Number.isInteger(n) && n >= 1 && n <= 20 ? n : DEFAULT_BARBERS;
}

const KEEP_SECONDS = 60 * 60 * 24 * 45; // kayıtlar 45 gün saklanır
const PER_PHONE_PER_DAY = 2;

const occKey = (date: string) => `qman:dolu:${date}`;
const dayKey = (date: string) => `qman:gun:${date}`;
const bookingKey = (id: string) => `qman:r:${id}`;
const phoneKey = (date: string, phone: string) => `qman:tel:${date}:${phone}`;

export async function occupancy(date: string): Promise<Record<string, number>> {
  const [raw] = await pipeline([["HGETALL", occKey(date)]]);
  const list = Array.isArray(raw) ? (raw as string[]) : [];
  const out: Record<string, number> = {};
  for (let i = 0; i + 1 < list.length; i += 2) out[list[i]] = Number(list[i + 1]);
  return out;
}

export type ReserveResult =
  | { ok: true; booking: Booking }
  | { ok: false; reason: "dolu" | "telefon" };

/**
 * Dilimleri atomik olarak artırır; kapasiteyi aşan olursa geri alır.
 * Böylece aynı saate eş zamanlı iki istek gelse de fazla randevu yazılmaz.
 */
export async function reserve(input: Omit<Booking, "id" | "token" | "createdAt">): Promise<ReserveResult> {
  const slots = slotsCovered(input.time, input.minutes);
  const occ = occKey(input.date);
  const tel = phoneKey(input.date, input.phone);

  const [phoneCount] = (await pipeline([["INCR", tel], ["EXPIRE", tel, KEEP_SECONDS]])) as number[];
  if (phoneCount > PER_PHONE_PER_DAY) {
    await pipeline([["DECR", tel]]);
    return { ok: false, reason: "telefon" };
  }

  const counts = (await pipeline([
    ...slots.map((slot) => ["HINCRBY", occ, slot, 1]),
    ["EXPIRE", occ, KEEP_SECONDS],
  ])) as number[];

  if (counts.slice(0, slots.length).some((c) => c > capacity())) {
    await pipeline([...slots.map((slot) => ["HINCRBY", occ, slot, -1]), ["DECR", tel]]);
    return { ok: false, reason: "dolu" };
  }

  const booking: Booking = {
    ...input,
    id: randomBytes(6).toString("hex"),
    token: randomBytes(12).toString("hex"),
    createdAt: Date.now(),
  };
  await pipeline([
    ["SET", bookingKey(booking.id), JSON.stringify(booking), "EX", KEEP_SECONDS],
    ["SADD", dayKey(booking.date), booking.id],
    ["EXPIRE", dayKey(booking.date), KEEP_SECONDS],
  ]);
  return { ok: true, booking };
}

export async function getBooking(id: string): Promise<Booking | null> {
  if (!/^[a-f0-9]{12}$/.test(id)) return null;
  const [raw] = await pipeline([["GET", bookingKey(id)]]);
  if (typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as Booking;
  } catch {
    return null;
  }
}

function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function tokenMatches(booking: Booking, token: unknown): boolean {
  return typeof token === "string" && sameSecret(token, booking.token);
}

/** Randevuyu siler ve dilimleri boşaltır. Silindiyse true. */
export async function cancel(booking: Booking): Promise<boolean> {
  const [removed] = (await pipeline([["DEL", bookingKey(booking.id)]])) as number[];
  if (!removed) return false;
  await pipeline([
    ...slotsCovered(booking.time, booking.minutes).map((slot) => ["HINCRBY", occKey(booking.date), slot, -1]),
    ["SREM", dayKey(booking.date), booking.id],
    ["DECR", phoneKey(booking.date, booking.phone)],
  ]);
  return true;
}

export async function bookingsOn(date: string): Promise<Booking[]> {
  const [ids] = (await pipeline([["SMEMBERS", dayKey(date)]])) as string[][];
  if (!ids?.length) return [];
  const [raws] = (await pipeline([["MGET", ...ids.map(bookingKey)]])) as (string | null)[][];
  return raws
    .map((raw) => {
      try {
        return raw ? (JSON.parse(raw) as Booking) : null;
      } catch {
        return null;
      }
    })
    .filter((b): b is Booking => b !== null)
    .sort((a, b) => a.time.localeCompare(b.time));
}

/** Aynı IP'den belirli sürede en fazla `limit` istek */
export async function rateLimited(ip: string, bucket: string, limit: number, seconds: number): Promise<boolean> {
  const key = `qman:limit:${bucket}:${ip}`;
  const [count] = (await pipeline([["INCR", key], ["EXPIRE", key, seconds]])) as number[];
  return count > limit;
}

export function adminPasswordMatches(given: string | null): boolean {
  const expected = process.env.QMAN_YONETIM_SIFRE;
  return Boolean(expected && given && sameSecret(given, expected));
}
