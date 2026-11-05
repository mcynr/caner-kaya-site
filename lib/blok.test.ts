import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cleanName, replay, SHAPES, weekKey, type Move } from "./blok";

describe("SHAPES", () => {
  it("oyundaki (public/blok/index.html) şekillerle aynı sırada ve aynı", () => {
    const html = readFileSync(join(__dirname, "../public/blok/index.html"), "utf8");
    const block = html.slice(html.indexOf("const SHAPES = ["), html.indexOf("];", html.indexOf("const SHAPES = [")));
    const fromHtml = [...block.matchAll(/m:(\[\[.*?\]\]),/g)].map((m) => JSON.parse(m[1]));
    expect(fromHtml).toEqual(SHAPES);
  });
});

describe("replay", () => {
  it("parça başına hücre sayısı kadar puan verir", () => {
    // 2x2 kare (4) + yatay 3 (3)
    expect(replay([[9, 0, 0, 0], [3, 0, 5, 0]])).toEqual({ ok: true, score: 7 });
  });

  it("dönmüş parçayı doğru yerleştirir", () => {
    // dikey 5'i bir kez döndürünce yatay 5 olur: (0,3)-(0,7) sığar
    expect(replay([[8, 1, 0, 3]])).toEqual({ ok: true, score: 5 });
    // döndürmeden dikey 5 aynı yere sığmaz mı? (0,3)'ten aşağı sığar, (5,3)'ten sığmaz
    expect(replay([[8, 0, 5, 3]]).ok).toBe(false);
  });

  it("satır patlatma, kombo ve tahta temizleme bonusunu oyundaki gibi hesaplar", () => {
    const moves: Move[] = [
      [7, 0, 0, 0], // yatay 5: (0,0)-(0,4)            +5
      [3, 0, 0, 5], // yatay 3: (0,5)-(0,7) satır 0 dolar +3 +10 (kombo 1) + tahta temiz +300
      [7, 0, 1, 0], // +5, patlama yok: kombo sıfırlanır
      [3, 0, 1, 5], // +3 +10 (kombo yine 1) +300
      [0, 0, 7, 7], // tek: +1
    ];
    expect(replay(moves)).toEqual({ ok: true, score: 5 + 3 + 10 + 300 + 5 + 3 + 10 + 300 + 1 });
  });

  it("art arda patlatınca kombo artar", () => {
    const moves: Move[] = [
      [7, 0, 0, 0], // satır 0: (0,0)-(0,4)  +5
      [7, 0, 1, 0], // satır 1: (1,0)-(1,4)  +5
      [12, 0, 0, 5], // 3x3: (0..2, 5..7) satır 0 ve 1 dolar: +9 +2*10 (kombo 1)
      [7, 0, 2, 0], // satır 2: (2,0)-(2,4) dolar: +5 +10*2 (kombo 2), tahta temiz +300
    ];
    expect(replay(moves)).toEqual({ ok: true, score: 5 + 5 + 9 + 20 + 5 + 20 + 300 });
  });

  it("aynı satır ve sütun birlikte dolunca iki çizgi sayar", () => {
    const moves: Move[] = [];
    // satır 0'ı (0,0) hariç doldur: yatay 5 + yatay 2 -> (0,1)-(0,7)
    moves.push([7, 0, 0, 1], [1, 0, 0, 6]);
    // sütun 0'ı (0,0) hariç doldur: dikey 5 + dikey 2 -> (1,0)-(7,0)
    moves.push([8, 0, 1, 0], [2, 0, 6, 0]);
    // köşeye tek blok: satır 0 ve sütun 0 birlikte patlar
    moves.push([0, 0, 0, 0]);
    expect(replay(moves)).toEqual({ ok: true, score: 5 + 2 + 5 + 2 + 1 + 2 * 10 + 300 });
  });

  it("dolu hücreye veya tahta dışına konan parçayı reddeder", () => {
    expect(replay([[9, 0, 0, 0], [0, 0, 1, 1]]).ok).toBe(false);
    expect(replay([[1, 0, 0, 7]]).ok).toBe(false);
    expect(replay([[0, 0, -1, 0]]).ok).toBe(false);
  });

  it("bozuk veriyi reddeder", () => {
    expect(replay("x").ok).toBe(false);
    expect(replay([]).ok).toBe(false);
    expect(replay([[99, 0, 0, 0]]).ok).toBe(false);
    expect(replay([[0, 4, 0, 0]]).ok).toBe(false);
    expect(replay([[0, 0, 0.5, 0]]).ok).toBe(false);
  });
});

describe("cleanName", () => {
  it("Türkçe harfleri kabul eder, boşlukları düzeltir", () => {
    expect(cleanName("  Çağrı   Öz ")).toBe("Çağrı Öz");
  });
  it("çok kısa, çok uzun veya garip karakterli adı reddeder", () => {
    expect(cleanName("a")).toBeNull();
    expect(cleanName("x".repeat(17))).toBeNull();
    expect(cleanName("<script>")).toBeNull();
  });
});

describe("weekKey", () => {
  it("haftayı Türkiye saatine göre Pazartesi'den başlatır", () => {
    expect(weekKey(new Date("2026-11-05T12:00:00+03:00"))).toBe("2026-11-02");
    expect(weekKey(new Date("2026-11-08T23:30:00+03:00"))).toBe("2026-11-02");
    // Pazar gece yarısını geçince (TR) yeni hafta
    expect(weekKey(new Date("2026-11-08T21:30:00Z"))).toBe("2026-11-09");
  });
});
