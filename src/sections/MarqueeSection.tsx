import { useEffect, useRef } from 'react';

const BASE = 'https://motionsites.ai/assets/';
const FILES = [
  'hero-space-voyage-preview-eECLH3Yc.gif',
  'hero-codenest-preview-Cgppc2qV.gif',
  'hero-vex-ventures-preview-BczMFIiw.gif',
  'hero-stellar-ai-v2-preview-DjvxjG3C.gif',
  'hero-asme-preview-B_nGDnTP.gif',
  'hero-transform-data-preview-Cx5OU29N.gif',
  'hero-vitara-preview-Cjz2QYyU.gif',
  'hero-terra-preview-BFjrCr7T.gif',
  'hero-skyelite-preview-DHaZIgUv.gif',
  'hero-aethera-preview-DknSlcTa.gif',
  'hero-designpro-preview-D8c5_een.gif',
  'hero-stellar-ai-preview-D3HL6bw1.gif',
  'hero-xportfolio-preview-D4A8maiC.gif',
  'hero-orbit-web3-preview-BXt4OttD.gif',
  'hero-nexora-preview-cx5HmUgo.gif',
  'hero-evr-ventures-preview-DZxeVFEX.gif',
  'hero-planet-orbit-preview-DWAP8Z1P.gif',
  'hero-new-era-preview-CocuDUm9.gif',
  'hero-wealth-preview-B70idl_u.gif',
  'hero-luminex-preview-CxOP7ce6.gif',
  'hero-celestia-preview-0yO3jXO8.gif',
];

// "hero-space-voyage-preview-xxxx.gif" -> "Space Voyage"
const nameOf = (file: string) =>
  file
    .replace(/^hero-/, '')
    .replace(/-preview-.*$/, '')
    .split('-')
    .map((w) => (w === 'ai' ? 'AI' : w[0].toUpperCase() + w.slice(1)))
    .join(' ');

const IMAGES = FILES.map((file) => ({ src: BASE + file, alt: `${nameOf(file)} website preview` }));
const ROW_1 = [...IMAGES.slice(0, 11), ...IMAGES.slice(0, 11), ...IMAGES.slice(0, 11)];
const ROW_2 = [...IMAGES.slice(11), ...IMAGES.slice(11), ...IMAGES.slice(11)];

function Row({ images, rowRef }: { images: typeof IMAGES; rowRef: React.RefObject<HTMLDivElement> }) {
  return (
    <div ref={rowRef} className="flex gap-3 w-max" style={{ willChange: 'transform' }}>
      {images.map((img, i) => (
        <img
          key={i}
          src={img.src}
          alt={i < images.length / 3 ? img.alt : ''}
          aria-hidden={i < images.length / 3 ? undefined : true}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={(e) => {
            // a preview that no longer exists drops out of the row instead of leaving an empty tile
            e.currentTarget.style.display = 'none';
          }}
          className="w-[420px] h-[270px] shrink-0 rounded-2xl object-cover bg-white/5"
        />
      ))}
    </div>
  );
}

export default function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const row1 = useRef<HTMLDivElement>(null);
  const row2 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const section = sectionRef.current;
      if (!section) return;
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3;
      // Each row starts one copy to the left (-33.333% of its own tripled width) so the
      // scroll-driven shift never reveals an empty edge.
      if (row1.current) row1.current.style.transform = `translateX(calc(-33.333% + ${offset - 200}px))`;
      if (row2.current) row2.current.style.transform = `translateX(calc(-33.333% + ${-(offset - 200)}px))`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section ref={sectionRef} aria-label="Selected work" className="bg-[#0C0C0C] pt-24 sm:pt-32 md:pt-40 pb-10 overflow-hidden">
      <div className="flex flex-col gap-3">
        <Row images={ROW_1} rowRef={row1} />
        <Row images={ROW_2} rowRef={row2} />
      </div>
    </section>
  );
}
