import { describe, expect, it } from "vitest";
import { getSpecialDay, parsePreviewDate } from "./special-days";

describe("getSpecialDay", () => {
  it("29 Ekim 2026'yı Cumhuriyet Bayramı olarak bulur", () => {
    const result = getSpecialDay(new Date("2026-10-29T12:00:00+03:00"));

    expect(result?.day.id).toBe("29-ekim");
    expect(result?.count).toBe(103);
  });

  it("29 Ekim dışındaki günde null döner", () => {
    expect(getSpecialDay(new Date("2026-10-30T12:00:00+03:00"))).toBeNull();
  });

  it("İstanbul saat dilimini kullanır (gece yarısı sınırı)", () => {
    expect(getSpecialDay(new Date("2026-10-28T21:30:00Z"))?.day.id).toBe("29-ekim");
    expect(getSpecialDay(new Date("2026-10-29T21:30:00Z"))).toBeNull();
  });

  it("10 Kasım'ı anma günü olarak bulur", () => {
    const result = getSpecialDay(new Date("2026-11-10T12:00:00+03:00"));

    expect(result?.day.id).toBe("10-kasim");
    expect(result?.count).toBe(88);
    expect(result?.day.tone).toBe("remember");
  });

  it("23 Nisan 2027'nin yıl sayısını hesaplar", () => {
    expect(getSpecialDay(new Date("2027-04-23T12:00:00+03:00"))?.count).toBe(107);
  });
});

describe("parsePreviewDate", () => {
  it("geçerli tarihi İstanbul öğlenine çevirir", () => {
    const date = parsePreviewDate("2026-10-29");

    expect(date).not.toBeNull();
    expect(date?.toISOString()).toBe("2026-10-29T09:00:00.000Z");
  });

  it("geçersiz değerlerde null döner", () => {
    expect(parsePreviewDate("abc")).toBeNull();
    expect(parsePreviewDate("2026-13-40")).toBeNull();
    expect(parsePreviewDate(null)).toBeNull();
  });
});
