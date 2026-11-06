import { describe, expect, it } from "vitest";
import {
  bookingDates,
  cleanCustomerName,
  cleanPhone,
  dayOptions,
  hoursSummary,
  isBookable,
  istanbulNow,
  openStatus,
  SERVICES,
  SLOT_MINUTES,
  slotsCovered,
} from "./qman";

// 2026-11-06 Cuma 07:00 UTC = 10:00 Türkiye
const FRI_10AM = Date.UTC(2026, 10, 6, 7, 0);

describe("istanbulNow", () => {
  it("UTC+3 kullanır, gece yarısı gün değişir", () => {
    expect(istanbulNow(FRI_10AM)).toEqual({ date: "2026-11-06", minutes: 600 });
    expect(istanbulNow(Date.UTC(2026, 10, 6, 21, 30)).date).toBe("2026-11-07");
  });
});

describe("hizmetler", () => {
  it("süreler yarım saatin katı ve kimlikler benzersiz", () => {
    for (const s of SERVICES) expect(s.minutes % SLOT_MINUTES).toBe(0);
    expect(new Set(SERVICES.map((s) => s.id)).size).toBe(SERVICES.length);
  });
});

describe("slotsCovered", () => {
  it("randevunun kapladığı dilimleri verir", () => {
    expect(slotsCovered("09:30", 90)).toEqual(["09:30", "10:00", "10:30"]);
  });
});

describe("dayOptions", () => {
  it("pazar kapalı", () => {
    expect(dayOptions("2026-11-08", 30, {}, 1, FRI_10AM)).toEqual([]);
  });

  it("geçmiş saatleri ve en az 30 dk sonrasını dikkate alır", () => {
    const times = dayOptions("2026-11-06", 30, {}, 1, FRI_10AM).map((o) => o.time);
    expect(times[0]).toBe("10:30");
    expect(times.at(-1)).toBe("20:30");
  });

  it("kapanıştan önce bitmeyen randevu verilmez", () => {
    const times = dayOptions("2026-11-07", 90, {}, 1, FRI_10AM).map((o) => o.time);
    expect(times[0]).toBe("09:00");
    expect(times.at(-1)).toBe("19:30");
  });

  it("dolu dilime denk gelen başlangıçları kapatır", () => {
    const opts = dayOptions("2026-11-07", 60, { "10:00": 1 }, 1, FRI_10AM);
    const byTime = Object.fromEntries(opts.map((o) => [o.time, o.available]));
    expect(byTime["09:00"]).toBe(true);
    expect(byTime["09:30"]).toBe(false); // 09:30-10:30, 10:00 dolu
    expect(byTime["10:00"]).toBe(false);
    expect(byTime["10:30"]).toBe(true);
  });

  it("kapasite 2 iken tek randevu dilimi doldurmaz", () => {
    const opts = dayOptions("2026-11-07", 30, { "10:00": 1 }, 2, FRI_10AM);
    expect(opts.find((o) => o.time === "10:00")?.available).toBe(true);
  });
});

describe("isBookable", () => {
  it("pencere dışındaki ve uydurma saatleri reddeder", () => {
    expect(isBookable("2026-11-07", "10:00", 30, {}, 1, FRI_10AM)).toBe(true);
    expect(isBookable("2026-11-07", "10:15", 30, {}, 1, FRI_10AM)).toBe(false);
    expect(isBookable("2026-11-05", "10:00", 30, {}, 1, FRI_10AM)).toBe(false);
    expect(isBookable("2026-12-30", "10:00", 30, {}, 1, FRI_10AM)).toBe(false);
    expect(bookingDates(FRI_10AM)).toHaveLength(14);
  });
});

describe("openStatus", () => {
  it("açık/kapalı durumunu ve sonraki açılışı verir", () => {
    expect(openStatus(FRI_10AM).open).toBe(true);
    // Cumartesi 21:30 → pazartesi açılır
    expect(openStatus(Date.UTC(2026, 10, 7, 18, 30)).label).toBe("Şu an kapalı · Açılış Pazartesi 09:00");
    // Cuma 07:00 → bugün açılır
    expect(openStatus(Date.UTC(2026, 10, 6, 4, 0)).label).toBe("Şu an kapalı · Açılış bugün 09:00");
  });
});

describe("hoursSummary", () => {
  it("aynı saatleri gruplar", () => {
    expect(hoursSummary()).toEqual([
      { days: "Pzt–Cmt", time: "09:00–21:00" },
      { days: "Pazar", time: "Kapalı" },
    ]);
  });
});

describe("form doğrulama", () => {
  it("telefonları normalleştirir", () => {
    expect(cleanPhone("0540 006 52 53")).toBe("5400065253");
    expect(cleanPhone("+90 (540) 006-52-53")).toBe("5400065253");
    expect(cleanPhone("212 555 55 55")).toBeNull();
    expect(cleanPhone("0540")).toBeNull();
  });

  it("isimleri temizler", () => {
    expect(cleanCustomerName("  Çağrı   Öztürk ")).toBe("Çağrı Öztürk");
    expect(cleanCustomerName("A")).toBeNull();
    expect(cleanCustomerName("<script>")).toBeNull();
  });
});
