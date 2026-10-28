"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import { SeatGL, type SeatGLInstance } from "./seatgl";
import "./koltuk.css";

type Palette = {
  seat: string;
  bg: string;
  ink: string;
  name: string;
};

/* Paletler: koltuk rengi, arka plan, yazı rengi */
const PAL: Palette[] = [
  { seat: "#F2B705", bg: "#FFE9A8", ink: "#3A2A00", name: "Sarı" },
  { seat: "#F25C8A", bg: "#FFD6E0", ink: "#4A0F24", name: "Pembe" },
  { seat: "#2D7FF9", bg: "#CDEBFF", ink: "#06264F", name: "Mavi" },
  { seat: "#3FB950", bg: "#D8F5C9", ink: "#0E3A12", name: "Yeşil" },
  { seat: "#7B4DFF", bg: "#E6DAFF", ink: "#24124F", name: "Mor" },
  { seat: "#FF5A1F", bg: "#151515", ink: "#F3EEE5", name: "Gece" },
  { seat: "#111111", bg: "#F3EEE5", ink: "#111111", name: "Krem" },
  { seat: "#FF5A1F", bg: "#FFE1D3", ink: "#3B1203", name: "Turuncu" },
];

const DOT_COUNT = 6;

/* Harfleri kelime kelime grupla: kelime içi bölünme olmasın, boşluklar .sp kalsın. */
function SplitText({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  let order = 0;

  return (
    <>
      {words.map((word, wordIndex) => {
        const letters = Array.from(word);
        const start = order;
        order += letters.length;

        const wordSpan = (
          <span
            key={`w-${wordIndex}`}
            className="w"
            style={{ display: "inline-block", whiteSpace: "nowrap" }}
          >
            {letters.map((ch, letterIndex) => (
              <span
                key={letterIndex}
                aria-hidden="true"
                style={{ transitionDelay: `${(start + letterIndex) * 35}ms` }}
              >
                {ch}
              </span>
            ))}
          </span>
        );

        if (wordIndex === words.length - 1) return wordSpan;

        const spaceDelay = order * 35;
        order += 1;

        return (
          <Fragment key={`g-${wordIndex}`}>
            {wordSpan}
            <span
              className="sp"
              aria-hidden="true"
              style={{ transitionDelay: `${spaceDelay}ms` }}
            />
          </Fragment>
        );
      })}
    </>
  );
}

export default function KoltukSayaciLanding() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const rootEl = root;

    const reduce = !!(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    const canvas = root.querySelector<HTMLCanvasElement>("#gl");
    const seat: SeatGLInstance | null = canvas
      ? SeatGL(canvas, { palette: PAL[0], dist: 6.2, yaw: 0.62, maxDpr: 1.25 })
      : null;

    if (seat) root.classList.add("has-gl");
    else if (canvas) canvas.style.display = "none";

    function applyInk(p: Palette) {
      rootEl.style.setProperty("--ink", p.ink);
      rootEl.style.setProperty("--accent", p.seat);
      const dark = p.name === "Gece";
      rootEl.style.setProperty("--card", dark ? "rgba(255,255,255,.07)" : "rgba(255,255,255,.55)");
      rootEl.style.setProperty("--line", dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.12)");
      rootEl.style.setProperty("--bg", p.bg);
    }

    /* Bölüm → palet + koltuk konumu */
    const scenes = Array.from(root.querySelectorAll<HTMLElement>(".scene"));
    const dots = root.querySelector<HTMLElement>("#dots");
    const dotButtons = dots ? Array.from(dots.querySelectorAll<HTMLButtonElement>("button")) : [];
    const catScenes = scenes.filter(
      (s) => s.classList.contains("hero") || s.classList.contains("cat"),
    );

    let current = -1;
    let curPal = 0;

    const dotHandlers: Array<[HTMLButtonElement, () => void]> = [];
    catScenes.forEach((s, i) => {
      const button = dotButtons[i];
      if (!button) return;
      const handler = () => s.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      button.addEventListener("click", handler);
      dotHandlers.push([button, handler]);
    });

    function position(pos: string | undefined) {
      if (!seat) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const aspect = w / h;
      const mobile = aspect < 1;
      const half = aspect / 2;

      if (pos === "center") {
        seat.setOffset(0, -0.02);
        seat.setDistance(mobile ? 8.2 : 6.0);
      } else if (pos === "left" || pos === "right") {
        if (mobile) {
          seat.setOffset(0, 0.22);
          seat.setDistance(9.2);
        } else {
          seat.setOffset((pos === "left" ? -1 : 1) * half * 0.5, 0);
          seat.setDistance(6.4);
        }
      } else {
        // 'far' — içerik bölümlerinde köşede küçük
        if (mobile) {
          seat.setOffset(0, 0.32);
          seat.setDistance(16);
        } else {
          seat.setOffset(half * 0.74, -0.24);
          seat.setDistance(13);
        }
      }
    }

    function setScene(i: number) {
      if (i === current) return;
      const s = scenes[i];
      if (!s) return;
      current = i;
      scenes.forEach((x, k) => {
        if (k === i) x.classList.add("on");
      });
      const p = Number(s.dataset.pal);
      if (p !== curPal) {
        curPal = p;
        if (seat) seat.setPalette(PAL[p]);
        applyInk(PAL[p]);
      } else {
        applyInk(PAL[p]);
      }
      position(s.dataset.pos);
      const ci = catScenes.indexOf(s);
      dotButtons.forEach((d, k) => {
        d.classList.toggle("act", k === ci);
      });
      if (dots) dots.style.opacity = ci < 0 ? "0" : "1";
    }

    function onScroll() {
      const mid = window.innerHeight * 0.5;
      let best = 0;
      let bestD = 1e9;
      scenes.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const d =
          r.top <= mid && r.bottom >= mid
            ? 0
            : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        if (d < bestD) {
          bestD = d;
          best = i;
        }
        if (r.top < window.innerHeight * 0.8) s.classList.add("on");
      });
      setScene(best);
      if (seat) seat.setScrollYaw(reduce ? 0 : (window.scrollY / Math.max(1, window.innerHeight)) * 0.9);
    }

    function onResize() {
      const c = current;
      current = -1;
      setScene(c < 0 ? 0 : c);
    }

    applyInk(PAL[0]);
    onScroll();
    const startRaf = window.requestAnimationFrame(() => {
      scenes[0]?.classList.add("on");
    });

    /* Sürükle → çevir; tıkla → renk değiştir (Codrops "Click anywhere") */
    let drag: { x: number; y: number; moved: number; id: number } | null = null;
    const interactive = "a,button,summary,details,input,label,.card,.chip,.rule,p,h1,h2,h3";

    function onPointerDown(e: PointerEvent) {
      if (!seat || e.button !== 0) return;
      const target = e.target as Element | null;
      if (target?.closest(interactive)) return;
      drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
      seat.setDragging(true);
    }

    function onPointerMove(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (e.pointerType !== "touch" || Math.abs(dx) > Math.abs(dy)) {
        seat?.dragBy(dx * 0.006, dy * 0.004);
      }
    }

    function onPointerEnd() {
      if (!drag) return;
      seat?.setDragging(false);
      if (drag.moved < 6 && seat) {
        // tıklama: sıradaki palet
        const n = (curPal + 1) % 5;
        curPal = n;
        seat.setPalette(PAL[n]);
        applyInk(PAL[n]);
        toast(PAL[n].name + " kabin");
      }
      drag = null;
    }

    const toastEl = root.querySelector<HTMLElement>("#toast");
    let toastTimer: ReturnType<typeof setTimeout> | undefined;

    function toast(msg: string) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      if (toastTimer !== undefined) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove("show");
      }, 1400);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      dotHandlers.forEach(([button, handler]) => button.removeEventListener("click", handler));
      window.cancelAnimationFrame(startRaf);
      if (toastTimer !== undefined) clearTimeout(toastTimer);
      if (seat) seat.destroy();
      root.classList.remove("has-gl");
    };
  }, []);

  return (
    <div className="ks-root" ref={rootRef}>
      <canvas id="gl" aria-hidden="true" />

      <header>
        <a className="logo" href="#top">
          <i></i>KOLTUK SAYACI
        </a>
        <nav>
          <Link href="/">← Ana sayfa</Link>
          <a href="#sayimlar">Sayımlar</a>
          <a href="#benefits">Avantajlar</a>
          <a href="#nasil">Nasıl çalışır</a>
          <a href="#sss">SSS</a>
          <a className="btn small" href="/downloads/koltuk-sayaci-v2.zip" download>
            Uzantıyı indir ↓
          </a>
        </nav>
      </header>

      <div className="dots" id="dots" aria-hidden="true">
        {Array.from({ length: DOT_COUNT }, (_, i) => (
          <button key={i} type="button" title={`Bölüm ${i + 1}`} />
        ))}
      </div>

      <main>
        <section className="hero scene" id="top" data-pal="0" data-pos="center">
          <div className="wrap">
            <p className="kicker reveal">Chrome uzantısı · Kabin sayımı</p>
            <h1 className="spaced" data-split aria-label="Koltuk Sayacı">
              <SplitText text="Koltuk Sayacı" />
            </h1>
            <div className="scroll-hint reveal d2">
              <span>Kaydırarak keşfet</span>
              <b></b>
              <span className="hint-sub">
                Koltuğu sürükleyerek çevir · boş alana tıklayınca renk değişir
              </span>
            </div>
          </div>
        </section>

        <div id="sayimlar"></div>

        <section className="cat scene right" data-pal="0" data-pos="left">
          <div className="wrap">
            <div className="text">
              <div className="num reveal">01 / 05</div>
              <h2 className="spaced" data-split aria-label="18+ Koltuk">
                <SplitText text="18+ Koltuk" />
              </h2>
              <p className="lead reveal d1">
                18. sıra ve gerisinde oturan yolcuların sayısı. Koltuk numarası okunur, sıra
                numarası eşik değere eşit ya da büyükse sayılır.
              </p>
              <div className="chips reveal d2">
                <span className="chip">18A</span>
                <span className="chip">22F</span>
                <span className="chip">31C</span>
                <span className="chip">Eşik ayarlanabilir</span>
              </div>
              <div className="rule reveal d3">
                Kural: koltuk hücresi <code>18A</code> gibi <code>sayı + harf</code> biçiminde
                olmalı. Biçime uymayan satırlar atlanır.
              </div>
            </div>
          </div>
        </section>

        <section className="cat scene" data-pal="1" data-pos="right">
          <div className="wrap">
            <div className="text">
              <div className="num reveal">02 / 05</div>
              <h2 className="spaced" data-split aria-label="INFT">
                <SplitText text="INFT" />
              </h2>
              <p className="lead reveal d1">
                Kucakta bebekle seyahat edenler. Yolcunun detay satırında <b>INFT</b> varsa ve
                koltuğu eşik sıranın önündeyse sayılır.
              </p>
              <div className="chips reveal d2">
                <span className="chip">INFT</span>
                <span className="chip">Detay satırı</span>
                <span className="chip">Ön kabin</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cat scene right" data-pal="2" data-pos="left">
          <div className="wrap">
            <div className="text">
              <div className="num reveal">03 / 05</div>
              <h2 className="spaced" data-split aria-label="WCH">
                <SplitText text="WCH" />
              </h2>
              <p className="lead reveal d1">
                Tekerlekli sandalye talepleri. Üç kod tek başlık altında toplanır, yine yalnızca
                eşik sıranın önündeki koltuklar için.
              </p>
              <div className="chips reveal d2">
                <span className="chip">WCHR</span>
                <span className="chip">WCHC</span>
                <span className="chip">WCHS</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cat scene" data-pal="3" data-pos="right">
          <div className="wrap">
            <div className="text">
              <div className="num reveal">04 / 05</div>
              <h2 className="spaced" data-split aria-label="CHLD">
                <SplitText text="CHLD" />
              </h2>
              <p className="lead reveal d1">
                Çocuk yolcular. Detay satırında <b>CHLD</b> kodu bulunan ve ön kabinde oturan
                yolcular sayılır.
              </p>
              <div className="chips reveal d2">
                <span className="chip">CHLD</span>
                <span className="chip">Detay satırı</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cat scene right" data-pal="4" data-pos="left">
          <div className="wrap">
            <div className="text">
              <div className="num reveal">05 / 05</div>
              <h2 className="spaced" data-split aria-label="Refakatçi">
                <SplitText text="Refakatçi" />
              </h2>
              <p className="lead reveal d1">
                Özel yolcuyla aynı grup kodunu taşıyan, ön kabindeki diğer yolcular. Özel yolcunun
                kendisi refakatçi sayılmaz, aynı kişi iki kez sayılmaz.
              </p>
              <div className="chips reveal d2">
                <span className="chip">Grup kodu</span>
                <span className="chip">Tekrarsız</span>
              </div>
              <div className="rule reveal d3">
                Toplam ek yolcu = <code>INFT + WCH + CHLD + Refakatçi</code>
              </div>
            </div>
          </div>
        </section>

        <section className="benefits scene" id="benefits" data-pal="5" data-pos="far">
          <div className="wrap">
            <h2 className="big reveal">
              Sayım değil, <em>tek tık.</em>
            </h2>
            <div className="grid">
              <article className="card reveal d1">
                <div className="ic">1</div>
                <div>
                  <h3>Tek tık</h3>
                  <p>Yolcu listesi açıkken “Say”a basın. Beş kalem ve toplam, saniyesinde ekranda.</p>
                </div>
              </article>
              <article className="card reveal d2">
                <div className="ic">⌂</div>
                <div>
                  <h3>Sayfada kalır</h3>
                  <p>Yalnızca açık sekmedeki tablo okunur. Hiçbir veri bir sunucuya gönderilmez.</p>
                </div>
              </article>
              <article className="card reveal d3">
                <div className="ic">⇄</div>
                <div>
                  <h3>Grup eşleştirme</h3>
                  <p>Refakatçiler grup koduyla bulunur; özel yolcunun kendisi listeden düşülür.</p>
                </div>
              </article>
              <article className="card reveal d3">
                <div className="ic">⧉</div>
                <div>
                  <h3>Kopyala, yapıştır</h3>
                  <p>Sonucu tek düğmeyle panoya alın, mesaja ya da rapora yapıştırın.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="how scene" id="nasil" data-pal="6" data-pos="far">
          <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 48 }}>
            <h2 className="big reveal">
              Üç adımda <em>kurulum.</em>
            </h2>
            <div className="steps">
              <div className="step reveal d1">
                <h3>İndir ve aç</h3>
                <p>Zip dosyasını indirip bir klasöre çıkarın.</p>
              </div>
              <div className="step reveal d2">
                <h3>Chrome’a yükle</h3>
                <p>
                  <b>chrome://extensions</b> → sağ üstten <b>Geliştirici modu</b> →{" "}
                  <b>Paketlenmemiş öğe yükle</b> → klasörü seçin.
                </p>
              </div>
              <div className="step reveal d3">
                <h3>Say</h3>
                <p>
                  Yolcu listesi sayfasındayken uzantı simgesine, ardından <b>Say</b> düğmesine
                  tıklayın.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="faq scene" id="sss" data-pal="7" data-pos="far">
          <div className="wrap">
            <h2 className="big reveal">
              Sık sorulan <em>sorular.</em>
            </h2>
            <div className="reveal d1">
              <details open>
                <summary>Hangi sayfalarda çalışır?</summary>
                <p>
                  Yolcu listesi bir tablo olarak gösterilen sayfalarda. Her satırda en az 9 hücre
                  olmalı: 1. hücre sıra numarası (100’den küçük), 6. hücre koltuk (<code>18A</code>{" "}
                  gibi), 9. hücre grup kodu.
                </p>
              </details>
              <details>
                <summary>INFT, WCH ve CHLD nasıl bulunuyor?</summary>
                <p>
                  Bu kodlar yolcunun hemen altındaki detay satırında aranır. Yalnızca eşik sıranın
                  (varsayılan 18) önündeki koltuklar sayılır.
                </p>
              </details>
              <details>
                <summary>Refakatçi nasıl hesaplanıyor?</summary>
                <p>
                  Özel yolcuyla aynı grup kodunu taşıyan, ön kabindeki diğer yolcular toplanır. Özel
                  yolcuların kendileri çıkarılır ve her kişi bir kez sayılır.
                </p>
              </details>
              <details>
                <summary>18 sınırını değiştirebilir miyim?</summary>
                <p>
                  Evet. v2 penceresindeki <b>Eşik sıra</b> alanından değiştirebilirsiniz; değer
                  tarayıcıda hatırlanır.
                </p>
              </details>
              <details>
                <summary>Veriler bir yere gönderiliyor mu?</summary>
                <p>
                  Hayır. Uzantı yalnızca <code>activeTab</code> ve <code>scripting</code>{" "}
                  izinlerini kullanır; sayım açık sekmede yapılır, ağ isteği yoktur.
                </p>
              </details>
            </div>
          </div>
        </section>

        <footer className="scene" data-pal="0" data-pos="far">
          <div className="huge reveal">
            Say.
            <br />
            Gönder.
            <br />
            Kalk.
          </div>
          <div className="row">
            <a className="btn" href="/downloads/koltuk-sayaci-v2.zip" download>
              Uzantıyı indir ↓
            </a>
            <span>Koltuk Sayacı v2.0 · Chrome MV3</span>
          </div>
        </footer>
      </main>

      <div className="toast" id="toast"></div>
    </div>
  );
}
