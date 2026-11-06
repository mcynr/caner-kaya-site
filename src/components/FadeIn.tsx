import { motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

type Tag = 'div' | 'section' | 'nav' | 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'li' | 'ul' | 'img' | 'article';

interface FadeInProps {
  children?: ReactNode;
  as?: Tag;
  className?: string;
  style?: CSSProperties;
  id?: string;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  [attr: `aria-${string}`]: string | boolean | undefined;
}

// One motion component per tag, created once and reused across renders.
const cache = new Map<Tag, typeof motion.div>();
const motionFor = (tag: Tag) => {
  let Comp = cache.get(tag);
  if (!Comp) {
    Comp = motion.create(tag) as unknown as typeof motion.div;
    cache.set(tag, Comp);
  }
  return Comp;
};

export default function FadeIn({
  children,
  as = 'div',
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  ...rest
}: FadeInProps) {
  const Comp = motionFor(as);
  return (
    <Comp
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
