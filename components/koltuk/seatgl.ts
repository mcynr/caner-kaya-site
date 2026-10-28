/* SeatGL — bağımsız WebGL motoru (kütüphane yok, çevrimdışı çalışır)
   - Işın yürütme (raymarch) ile çizilen 3D uçak koltuğu
   - Koltuk kumaşında alttan üste gürültülü renk geçişi
   - Arka planda merkezden dışa yayılan gürültülü halka + grain
   Kullanım: const s = SeatGL(canvas, {palette:{seat,bg}}); s.setPalette({seat,bg}); s.pulse(); */

export type SeatPalette = {
  seat: string;
  bg: string;
};

export type SeatGLOptions = {
  palette?: SeatPalette;
  dist?: number;
  yaw?: number;
  maxDpr?: number;
  grain?: number;
};

export type SeatGLInstance = {
  setPalette: (p: SeatPalette, instant?: boolean) => void;
  pulse: () => void;
  setOffset: (x: number, y: number) => void;
  setDistance: (d: number) => void;
  setYaw: (y: number) => void;
  setScrollYaw: (y: number) => void;
  dragBy: (dx: number, dy: number) => void;
  setDragging: (v: boolean) => void;
  destroy: () => void;
};

type RGB = [number, number, number];

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = [
  "precision highp float;",
  "uniform vec2 uRes;uniform float uTime;",
  "uniform vec3 uSeatA;uniform vec3 uSeatB;uniform vec3 uBgA;uniform vec3 uBgB;",
  "uniform float uProg;uniform float uRing;uniform vec2 uRot;uniform vec2 uOff;",
  "uniform float uDist;uniform float uGrain;",

  "float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
  "float noise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.-2.*f);",
  " return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),",
  "            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}",
  "float fbm(vec3 p){float a=.5;float s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}",
  "mat2 rot(float a){float c=cos(a);float s=sin(a);return mat2(c,-s,s,c);}",
  "float sdRB(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}",

  /* Koltuk parçaları: 1 = kumaş, 2 = baş örtüsü, 3 = metal/plastik */
  "vec2 map(vec3 p){",
  " p.y+=.1;",
  " float dC=sdRB(p-vec3(0.,-.30,.14),vec3(.58,.12,.52),.11);",
  " vec3 b=p-vec3(0.,.45,-.40);b.yz=rot(-.16)*b.yz;",
  " float dB=sdRB(b,vec3(.58,.74,.12),.12);",
  " float fab=min(dC,dB);",
  " float dH=sdRB(b-vec3(0.,.52,.025),vec3(.605,.25,.135),.12);",
  " vec3 a=p;a.x=abs(a.x)-.72;",
  " float dA=sdRB(a-vec3(0.,-.02,.05),vec3(.07,.05,.48),.045);",
  " dA=min(dA,sdRB(a-vec3(0.,-.32,.38),vec3(.04,.27,.04),.03));",
  " float dF=sdRB(p-vec3(0.,-.62,.08),vec3(.66,.05,.34),.04);",
  " vec3 l=p;l.x=abs(l.x)-.5;l.z=abs(l.z-.08)-.28;",
  " dF=min(dF,sdRB(l-vec3(0.,-.95,0.),vec3(.045,.33,.045),.03));",
  " vec3 f=p;f.x=abs(f.x)-.5;",
  " dF=min(dF,sdRB(f-vec3(0.,-1.26,.08),vec3(.05,.03,.42),.025));",
  " float metal=min(dA,dF);",
  " vec2 r=vec2(fab,1.);",
  " if(dH<r.x+.002)r=vec2(dH,2.);",
  " if(metal<r.x)r=vec2(metal,3.);",
  " return r;}",

  "vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);",
  " return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}",
  "float ao(vec3 p,vec3 n){float o=0.;float s=1.;for(int i=1;i<=5;i++){float h=.03*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-2.2*o,0.,1.);}",

  "vec3 background(vec2 c){",
  " float d=length(c);float R=2.6;",
  " float op=clamp(1.1*uRing,0.,1.);float ip=clamp(1.1*uRing-.05,0.,1.);",
  " float inner=1.-smoothstep((ip-.4)*R,ip*R,d);",
  " float outer=1.-smoothstep((op-.1)*R,ip*R,d);",
  " float band=clamp(outer-inner,0.,1.);",
  " vec3 col=mix(uBgA,uBgB,inner);",
  " float dens=max(1.8-d,.2);",
  " float n=noise(vec3(c*38.*dens,uTime*1.4));",
  " col=mix(col,uSeatB,.65*band*smoothstep(.45,.8,n));",
  " float idle=sin(d*14.-uTime*1.6)*.5+.5;",
  " col*=1.-.025*idle*smoothstep(1.4,.2,d);",
  " vec2 s=(c-vec2(0.,-1.40*1.9/uDist))/(vec2(.85,.13)*1.9/uDist);",
  " col*=1.-.20*smoothstep(1.,0.,length(s));",
  " return col;}",

  "void main(){",
  " vec2 frag=gl_FragCoord.xy;",
  " vec2 c=(frag-.5*uRes)/uRes.y-uOff;",
  " vec3 col=background(c);",
  " vec3 ro=vec3(0.,.05,uDist);vec3 rd=normalize(vec3(c,-1.9));",
  " mat2 rx=rot(uRot.y);mat2 ry=rot(uRot.x);",
  " ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;",
  " float bb=dot(ro,rd);float cc=dot(ro,ro)-2.25*2.25;float disc=bb*bb-cc;",
  " if(disc>0.){",
  "  float t=max(-bb-sqrt(disc),0.);float tmax=-bb+sqrt(disc);vec2 h=vec2(1.,0.);",
  "  for(int i=0;i<90;i++){h=map(ro+rd*t);if(h.x<.0012||t>tmax)break;t+=h.x*.92;}",
  "  if(h.x<.0012){",
  "   vec3 p=ro+rd*t;vec3 n=nrm(p);",
  "   vec3 L=normalize(vec3(.55,.85,.75));",
  "   float dif=clamp(dot(n,L),0.,1.);float hemi=.5+.5*n.y;",
  "   float fre=pow(1.-clamp(dot(n,-rd),0.,1.),3.);",
  "   float spe=pow(clamp(dot(reflect(rd,n),L),0.,1.),28.);",
  "   float o=ao(p,n);",
  "   vec3 base=vec3(.16,.16,.18);float ks=.9;",
  "   if(h.y<1.5){",
  "    float hh=(p.y+1.35)/2.95;float e=fbm(p*3.2+vec3(0.,0.,uTime*.25))-.5;",
  "    float pr=uProg*1.45-.22;float v=hh+e*.28;",
  "    float m=smoothstep(pr-.015,pr+.015,v);",
  "    base=mix(uSeatB,uSeatA,m);",
  "    float edge=1.-smoothstep(0.,.022,abs(v-pr));",
  "    base=mix(base,vec3(1.),edge*.85*step(.001,uProg)*step(uProg,.999));",
  "    base*=1.-.10*smoothstep(.86,1.,abs(sin(p.y*8.5)));",
  "    base*=.94+.06*noise(p*90.);",
  "    ks=.12;",
  "   }else if(h.y<2.5){base=vec3(.95,.93,.89)*(.97+.03*noise(p*120.));ks=.1;}",
  "   col=base*(.30*hemi+.85*dif)*o+spe*ks+fre*mix(uBgA,uBgB,.5)*.30;",
  "  }",
  " }",
  " float g=fract(sin(dot(frag+fract(uTime)*91.,vec2(12.9898,78.233)))*43758.5453);",
  " col+=(g-.5)*uGrain;",
  " gl_FragColor=vec4(col,1.);}",
].join("\n");

function hex(h: string): RGB {
  h = String(h).replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function ease(u: number): number {
  u = Math.min(1, Math.max(0, u));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function spring(x: number, v: number, target: number, k: number, c: number, dt: number): [number, number] {
  const a = k * (target - x) - c * v;
  v += a * dt;
  x += v * dt;
  return [x, v];
}

function getContext(canvas: HTMLCanvasElement): WebGLRenderingContext | null {
  try {
    return canvas.getContext("webgl", { antialias: false, alpha: false });
  } catch {
    return null;
  }
}

export function SeatGL(canvas: HTMLCanvasElement, opts: SeatGLOptions = {}): SeatGLInstance | null {
  const gl = getContext(canvas);
  if (!gl) return null;
  const glc = gl;

  function sh(type: number, src: string): WebGLShader {
    const s = glc.createShader(type);
    if (!s) throw new Error("SeatGL: shader oluşturulamadı");
    glc.shaderSource(s, src);
    glc.compileShader(s);
    if (!glc.getShaderParameter(s, glc.COMPILE_STATUS)) {
      throw new Error(glc.getShaderInfoLog(s) ?? "SeatGL: shader hatası");
    }
    return s;
  }

  const prog = gl.createProgram();
  try {
    if (!prog) throw new Error("SeatGL: program oluşturulamadı");
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "SeatGL: bağlantı hatası");
  } catch (e) {
    console.warn("SeatGL:", e);
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U: Record<string, WebGLUniformLocation | null> = {};
  ["uRes", "uTime", "uSeatA", "uSeatB", "uBgA", "uBgB", "uProg", "uRing", "uRot", "uOff", "uDist", "uGrain"].forEach(
    (n) => {
      U[n] = gl.getUniformLocation(prog, n);
    },
  );

  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const p0 = opts.palette || { seat: "#F2B705", bg: "#FFE9A8" };
  const d0 = opts.dist || 6.2;
  const y0 = opts.yaw != null ? opts.yaw : 0.62;
  const S = {
    seatA: hex(p0.seat),
    seatB: hex(p0.seat),
    bgA: hex(p0.bg),
    bgB: hex(p0.bg),
    tSeam: -1e9,
    tRing: -1e9,
    seamDur: 1.5,
    ringDur: 1.7,
    off: [0, 0] as [number, number],
    offT: [0, 0] as [number, number],
    offV: [0, 0] as [number, number],
    dist: d0,
    distT: d0,
    distV: 0,
    yaw: y0,
    yawT: y0,
    drag: [0, 0] as [number, number],
    dragV: [0, 0] as [number, number],
    dragging: false,
    scrollYaw: 0,
    res: 1,
    maxDpr: opts.maxDpr || 1.25,
    frames: 0,
    acc: 0,
  };
  const start = performance.now();
  let last = start;
  let raf = 0;
  let alive = true;

  function now(): number {
    return (performance.now() - start) / 1000;
  }

  function resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, S.maxDpr) * S.res;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function frame(ms: number): void {
    if (!alive) return;
    const dt = Math.min(0.05, Math.max(0, (ms - last) / 1000));
    last = ms;
    S.frames++;
    S.acc += dt; // yavaş cihazda çözünürlüğü düşür
    if (S.frames === 45) {
      if (S.acc / 45 > 0.024 && S.res > 0.55) S.res *= 0.8;
      S.frames = 0;
      S.acc = 0;
    }
    resize();
    const t = now();
    let r: [number, number];
    for (let i = 0; i < 2; i++) {
      r = spring(S.off[i], S.offV[i], S.offT[i], 60, 14, dt);
      S.off[i] = r[0];
      S.offV[i] = r[1];
    }
    r = spring(S.dist, S.distV, S.distT, 60, 14, dt);
    S.dist = r[0];
    S.distV = r[1];
    S.yaw += (S.yawT - S.yaw) * Math.min(1, dt * 4);
    if (!S.dragging) {
      for (let i = 0; i < 2; i++) {
        r = spring(S.drag[i], S.dragV[i], 0, 70, 9, dt);
        S.drag[i] = r[0];
        S.dragV[i] = r[1];
      }
    }
    const yaw = S.yaw + (reduce ? 0 : Math.sin(t * 0.55) * 0.22) + S.drag[0] + S.scrollYaw;
    const pitch = Math.max(-0.35, Math.min(0.45, 0.16 + S.drag[1] + (reduce ? 0 : Math.sin(t * 0.4) * 0.03)));
    const seam = reduce ? 1 : ease((t - S.tSeam) / S.seamDur);
    const ring = reduce ? 1 : Math.min(1, Math.max(0, (t - S.tRing) / S.ringDur));
    if (ring >= 1) S.bgA = S.bgB.slice() as RGB;
    if (seam >= 1) S.seatA = S.seatB.slice() as RGB;

    glc.viewport(0, 0, canvas.width, canvas.height);
    glc.uniform2f(U.uRes, canvas.width, canvas.height);
    glc.uniform1f(U.uTime, t);
    glc.uniform3fv(U.uSeatA, S.seatA);
    glc.uniform3fv(U.uSeatB, S.seatB);
    glc.uniform3fv(U.uBgA, S.bgA);
    glc.uniform3fv(U.uBgB, S.bgB);
    glc.uniform1f(U.uProg, seam);
    glc.uniform1f(U.uRing, ring);
    glc.uniform2f(U.uRot, yaw, pitch);
    glc.uniform2f(U.uOff, S.off[0], S.off[1]);
    glc.uniform1f(U.uDist, S.dist);
    glc.uniform1f(U.uGrain, opts.grain != null ? opts.grain : 0.045);
    glc.drawArrays(glc.TRIANGLES, 0, 3);
    raf = window.requestAnimationFrame(frame);
  }

  raf = window.requestAnimationFrame(frame);

  const onContextLost = (e: Event): void => {
    e.preventDefault();
    alive = false;
    window.cancelAnimationFrame(raf);
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  return {
    setPalette: (p: SeatPalette, instant?: boolean) => {
      // koltuk alttan üste, arka plan merkezden dışa
      const t = now();
      const seat = hex(p.seat);
      const bg = hex(p.bg);
      if (instant || reduce) {
        S.seatA = seat;
        S.seatB = seat;
        S.bgA = bg;
        S.bgB = bg;
        S.tSeam = -1e9;
        S.tRing = -1e9;
        return;
      }
      if (ease((t - S.tSeam) / S.seamDur) < 1) S.seatA = S.seatB.slice() as RGB;
      if ((t - S.tRing) / S.ringDur < 1) S.bgA = S.bgB.slice() as RGB;
      S.seatB = seat;
      S.bgB = bg;
      S.tSeam = t;
      S.tRing = t;
    },
    pulse: () => {
      const t = now();
      if ((t - S.tRing) / S.ringDur >= 1) {
        S.bgA = S.bgB.slice() as RGB;
        S.tRing = t;
      }
    },
    setOffset: (x: number, y: number) => {
      S.offT = [x, y];
    },
    setDistance: (d: number) => {
      S.distT = d;
    },
    setYaw: (y: number) => {
      S.yawT = y;
    },
    setScrollYaw: (y: number) => {
      S.scrollYaw = y;
    },
    dragBy: (dx: number, dy: number) => {
      S.drag[0] = Math.max(-0.8, Math.min(0.8, S.drag[0] + dx));
      S.drag[1] = Math.max(-0.4, Math.min(0.3, S.drag[1] + dy));
      S.dragV = [0, 0];
    },
    setDragging: (v: boolean) => {
      S.dragging = !!v;
    },
    destroy: () => {
      alive = false;
      window.cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
    },
  };
}
