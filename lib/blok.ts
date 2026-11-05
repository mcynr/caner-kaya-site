/**
 * Blok Ustası sıralaması için sunucu tarafı kurallar.
 *
 * Oyun tarayıcıda oynandığı için gönderilen skora doğrudan güvenilmez:
 * istemci her hamleyi [şekil, dönüş, satır, sütun] olarak kaydeder, sunucu
 * oyunu boş tahtadan yeniden oynayıp skoru kendisi hesaplar.
 * Şekiller ve puanlama public/blok/index.html ile birebir aynı olmalıdır
 * (blok.test.ts bunu kontrol eder).
 */

export const SIZE = 8;
export const CLEAR_BONUS = 300;
export const MAX_MOVES = 5000;

/** Oyundaki taban şekiller, index.html'deki SHAPES dizisiyle aynı sırada. */
export const SHAPES: number[][][] = [
  [[1]],
  [[1, 1]],
  [[1], [1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1, 1, 1]],
  [[1], [1], [1], [1]],
  [[1, 1, 1, 1, 1]],
  [[1], [1], [1], [1], [1]],
  [[1, 1], [1, 1]],
  [[1, 1, 1], [1, 1, 1]],
  [[1, 1], [1, 1], [1, 1]],
  [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  [[1, 0], [1, 0], [1, 1]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1], [0, 1], [0, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[1, 0], [1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[0, 1, 0], [1, 1, 1], [0, 1, 0]],
];

export type Move = [shape: number, rotation: number, row: number, col: number];

/** Saat yönünde 90° döndürme (oyundaki rotate ile aynı). */
export function rotate(m: number[][]): number[][] {
  const rows = m.length;
  const cols = m[0].length;
  const out: number[][] = [];
  for (let c = 0; c < cols; c++) {
    const row: number[] = [];
    for (let r = rows - 1; r >= 0; r--) row.push(m[r][c]);
    out.push(row);
  }
  return out;
}

const isInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);

export type ReplayResult = { ok: true; score: number } | { ok: false; error: string };

/** Hamleleri boş tahtada oynatır; geçersiz bir hamle varsa hata döner. */
export function replay(moves: unknown): ReplayResult {
  if (!Array.isArray(moves)) return { ok: false, error: "Hamle kaydı yok" };
  if (moves.length === 0) return { ok: false, error: "Hamle yok" };
  if (moves.length > MAX_MOVES) return { ok: false, error: "Çok fazla hamle" };

  const board: boolean[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  let score = 0;
  let combo = 0;

  for (let n = 0; n < moves.length; n++) {
    const mv = moves[n];
    if (!Array.isArray(mv) || mv.length !== 4 || !mv.every(isInt)) {
      return { ok: false, error: `Hamle ${n + 1} bozuk` };
    }
    const [s, rot, row, col] = mv as Move;
    if (s < 0 || s >= SHAPES.length || rot < 0 || rot > 3) {
      return { ok: false, error: `Hamle ${n + 1}: bilinmeyen parça` };
    }

    let m = SHAPES[s];
    for (let i = 0; i < rot; i++) m = rotate(m);

    let cells = 0;
    for (let r = 0; r < m.length; r++) {
      for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const br = row + r;
        const bc = col + c;
        if (br < 0 || br >= SIZE || bc < 0 || bc >= SIZE || board[br][bc]) {
          return { ok: false, error: `Hamle ${n + 1}: parça oraya sığmıyor` };
        }
        board[br][bc] = true;
        cells++;
      }
    }
    score += cells;

    const fullRows: number[] = [];
    const fullCols: number[] = [];
    for (let r = 0; r < SIZE; r++) if (board[r].every(Boolean)) fullRows.push(r);
    for (let c = 0; c < SIZE; c++) if (board.every((line) => line[c])) fullCols.push(c);
    const lines = fullRows.length + fullCols.length;

    if (lines > 0) {
      combo++;
      score += lines * 10 * combo;
      for (const r of fullRows) for (let c = 0; c < SIZE; c++) board[r][c] = false;
      for (const c of fullCols) for (let r = 0; r < SIZE; r++) board[r][c] = false;
      if (board.every((line) => line.every((v) => !v))) score += CLEAR_BONUS;
    } else {
      combo = 0;
    }
  }

  return { ok: true, score };
}

/** Oyuncu adı: 2-16 karakter; harf, rakam, boşluk ve _ . - */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 16) return null;
  if (!/^[\p{L}\p{N} _.\-]+$/u.test(name)) return null;
  return name;
}

/** Oyuncu kimliği: cihazda üretilen rastgele UUID. */
export function cleanId(raw: unknown): string | null {
  return typeof raw === "string" && /^[a-zA-Z0-9-]{8,40}$/.test(raw) ? raw : null;
}

/** Türkiye saatine göre haftanın anahtarı (Pazartesi başlar), ör. "2026-11-02". */
export function weekKey(now: Date = new Date()): string {
  const tr = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const day = (tr.getUTCDay() + 6) % 7; // Pazartesi = 0
  const monday = new Date(Date.UTC(tr.getUTCFullYear(), tr.getUTCMonth(), tr.getUTCDate() - day));
  return monday.toISOString().slice(0, 10);
}
