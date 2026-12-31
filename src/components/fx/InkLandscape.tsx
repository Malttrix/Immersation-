import { useEffect, useRef } from "react";

/**
 * A generated ink-wash landscape. One WebGL quad, no image or video download.
 * `time`: 0 dawn, 1 day, 2 dusk, 3 night. `ref`-style live control goes through `drive`.
 */
export interface Scene {
  time: number;
  seed: number;
  /** 0..1, how far the viewer has climbed; near ridges sink faster than far ones. */
  climb?: number;
  /** 0..1, how much mist hides the land. */
  mist?: number;
  /** 0 none, 1 the lower third is still water. */
  water?: number;
  sunX?: number;
  sunY?: number;
  sunR?: number;
  /** 0..1, shooting stars above the hills. */
  meteors?: number;
  /** Keep the given sun position on narrow screens too. */
  free?: boolean;
}

const FRAG = `precision highp float;
uniform vec2 uRes,uPtr;uniform float uT,uSeed,uClimb,uMist,uWater;uniform vec3 uSun,uSkyA,uSkyB,uInk,uFar,uFog,uDisc;uniform float uNight,uMeteor;uniform vec4 uShoot[10];
float h1(float n){return fract(sin(n*127.1+uSeed*3.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}
float ridge(float x){float s=0.,a=.55;for(int i=0;i<5;i++){float n=n1(x);s+=a*(1.-abs(2.*n-1.));x=x*1.93+9.1;a*=.46;}return s;}
float tree(float x,float d,float o){float c=floor(x*d),f=fract(x*d)-.5+(h1(c+o)-.5)*.4;float h=.3+.7*h1(c*1.7+o);return max(0.,1.-abs(f)*2.7)*h;}
float trees(float x,float d){return max(tree(x,d,3.),max(tree(x+.013,d*1.63,31.)*.8,tree(x+.007,d*2.7,57.)*.55));}
vec3 land(vec2 p,float asp){
 vec3 c=mix(uSkyB,uSkyA,smoothstep(.12,1.,p.y));
 float wash=fbm(vec2(p.x*1.6,p.y*3.)+uSeed);c=mix(c,uFog,(wash-.42)*.34);
 vec2 q=vec2((p.x-uSun.x)*asp,p.y-(uSun.y-uClimb*.16));float r=length(q);
 float edge=(fbm(q*30.+3.)-.5)*.004;
 float disc=smoothstep(uSun.z+.005,uSun.z-.004,r+edge);
 c=mix(c,uDisc,exp(-r*4.6)*.3);
 c=mix(c,mix(uDisc,uSkyB,smoothstep(.0,1.,(uSun.z-q.y)/(2.*uSun.z)-.25)*.38),disc*(.9-.14*fbm(q*9.)));
 if(uMeteor>.01&&p.y>.25){for(int i=0;i<10;i++){vec4 s=uShoot[i];if(s.w<.01)continue;
  const vec2 dir=vec2(-.878,-.479);vec2 v=vec2(p.x*asp,p.y)-vec2(s.x*asp,0.)-vec2(0.,s.y);
  float back=-dot(v,dir),side=abs(v.x*dir.y-v.y*dir.x),tail=smoothstep(s.z,0.,back)*step(0.,back);
  float glow=tail*tail*smoothstep(.0030*(.35+tail),0.,side)+exp(-dot(v,v)*52000.)*.9+tail*exp(-side*170.)*.10;
  c+=vec3(1.,.93,.82)*glow*s.w*uMeteor*(1.-disc);}}
 if(uNight>.01){vec2 g=vec2(p.x*asp,p.y)*70.;vec2 id=floor(g);float s=step(.972,h2(id+uSeed));float d=length(fract(g)-.5);c+=s*smoothstep(.16,.0,d)*uNight*(.35+.35*sin(uT*.8+h2(id)*40.))*smoothstep(.45,.8,p.y);}
 for(int i=0;i<6;i++){
  float f=float(i)/5.;
  float par=(.012+f*.055)*uPtr.x+uT*.0011*(1.-f);
  float fr=mix(1.05,2.3,f);
  float x=p.x*asp*fr+float(i)*7.3+uSeed+par*fr;
  float amp=mix(.30,.15,f);
  float base=mix(.39,.02,f)-uClimb*mix(.05,.62,f)+uPtr.y*f*.012;
  float hill=base+ridge(x*.72)*amp;float y=hill;
  if(i>2)y+=trees(x,mix(46.,20.,(f-.6)*2.5))*mix(.012,.05,(f-.6)*2.5);
  float m=smoothstep(.0035,-.0025,p.y-y);
  vec3 ink=mix(uFar,uInk,f*f*.92+.04);
  ink=mix(ink,uFar,(fbm(vec2(x*3.4,p.y*13.))-.42)*.42*(1.-f*.5));
  float depth=clamp((hill-p.y)/mix(.26,.36,f),0.,1.);
  float drift=fbm(vec2(p.x*asp*2.1-uT*.014*(1.+f),p.y*5.5+float(i)*3.));
  float fog=smoothstep(.12,1.,depth+(drift-.45)*.62)*mix(.95,.38,f);
  fog=clamp(fog+uMist*(1.-f*.35),0.,1.);
  c=mix(c,mix(ink,uFog,fog),m);
 }
 return c;}
void main(){
 vec2 p=gl_FragCoord.xy/uRes;float asp=min(uRes.x/uRes.y,2.4);
 vec3 c;float w=.27*uWater;
 if(uWater>.5&&p.y<w){float d=(w-p.y)/w;float rip=(n2(vec2(p.x*asp*6.,p.y*110.+uT*.45))-.5)*.022*(.3+d);
  c=land(vec2(p.x+rip,w+(w-p.y)*1.25),asp);c=mix(c,uFog,.26+.2*d);c=mix(c,uInk,.1*d);
  c+=(smoothstep(.72,.95,n2(vec2(p.x*asp*4.-uT*.05,p.y*150.)))*.05);
 }else c=land(p,asp);
 float g=h2(gl_FragCoord.xy+floor(uT*0.))-.5;c+=g*.022+(fbm(p*vec2(asp,1.)*46.)-.5)*.02;
 c*=1.-.1*pow(length((p-vec2(.5,.55))*vec2(.9,.8)),2.2);
 gl_FragColor=vec4(c,1.);}`;

/** Position, tail length and brightness of each shooting star at time t (seconds); worked out here once per frame, not per pixel. */
export function shootingStars(t: number, asp: number, out = new Float32Array(40)) {
  const r = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  out.fill(0);
  for (let k = 0, i = 0; k < 22 && i < 10; k++) {
    const period = 3 + r(k * 3.1) * 4.6, turn = t / period + r(k * 7.7), n = Math.floor(turn), f = (turn - n) * period / 1.5;
    if (f >= 1) continue;
    const far = f * (0.5 + 0.4 * r(n * 3.3 + k)), fade = Math.min(1, f / 0.16) * Math.min(1, (1 - f) / 0.45);
    out.set([0.1 + 1.2 * r(n * 1.7 + k * 11.3) - 0.878 * far / asp, 0.74 + 0.42 * r(n * 2.3 + k * 5.9) - 0.479 * far, 0.1 + 0.24 * r(n * 0.7 + k * 2.1), fade * (0.5 + 0.5 * r(n + k * 9))], i++ * 4);
  }
  return out;
}

type RGB = [number, number, number];
const hex = (s: string): RGB => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255) as RGB;
// Brand palette only: parchment, sand, stone, rust, gold, cypress, obsidian and their mixes.
const PAL = [
  { a: "#EDE4D6", b: "#E6CDB4", ink: "#1A2F24", far: "#B9B4A2", fog: "#F1E9DD", disc: "#A8573A", night: 0 },
  { a: "#E4E3D8", b: "#F1EADD", ink: "#1F382B", far: "#B4BBAC", fog: "#F4F1EB", disc: "#C9A873", night: 0 },
  { a: "#6F5A4C", b: "#D79C72", ink: "#13231B", far: "#8C7463", fog: "#D9B797", disc: "#B4532F", night: 0.15 },
  { a: "#0D1813", b: "#263D31", ink: "#08100C", far: "#355044", fog: "#3E584B", disc: "#EADFC9", night: 1 },
].map(p => ({ a: hex(p.a), b: hex(p.b), ink: hex(p.ink), far: hex(p.far), fog: hex(p.fog), disc: hex(p.disc), night: p.night }));
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t) as RGB;

export const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function InkLandscape({ scene, drive, className = "" }: { scene: Scene; drive?: React.MutableRefObject<Partial<Scene> & { hidden?: boolean }>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(scene);
  live.current = scene;

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // The CSS sky behind the canvas stays as the complete still.
    const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn("Landscape unavailable", gl.getProgramInfoLog(prog)); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["uRes","uPtr","uT","uSeed","uClimb","uMist","uWater","uSun","uSkyA","uSkyB","uInk","uFar","uFog","uDisc","uNight","uMeteor","uShoot"].map(n => [n, gl.getUniformLocation(prog, n)]));
    const still = reducedMotion(), shoot = new Float32Array(40);
    let frame = 0, last = 0, visible = true, lost = false, quality = 1, slow = 0;
    const target = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
    const start = performance.now();

    const size = () => {
      const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      // Ink is soft: a sub-native buffer looks the same and keeps phones cool.
      const scale = Math.min(Math.min(devicePixelRatio, 1.25), Math.sqrt(1100000 / (w * h))) * quality;
      canvas.width = Math.max(2, Math.round(w * scale)); canvas.height = Math.max(2, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const draw = (now: number) => {
      const s = { ...live.current, ...(drive?.current || {}) } as Scene;
      const t = Math.max(0, Math.min(3, s.time)), i = Math.min(2, Math.floor(t)), f = t - i, A = PAL[i], B = PAL[i + 1];
      const c = (k: "a" | "b" | "ink" | "far" | "fog" | "disc") => mix(A[k], B[k], f);
      const narrow = canvas.width < canvas.height;
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform2f(u.uPtr, ptr.x, ptr.y);
      gl.uniform1f(u.uT, still ? 12 : 12 + (now - start) / 1000);
      gl.uniform1f(u.uSeed, s.seed); gl.uniform1f(u.uClimb, s.climb || 0); gl.uniform1f(u.uMist, s.mist || 0); gl.uniform1f(u.uWater, s.water || 0); gl.uniform1f(u.uMeteor, s.meteors || 0);
      if (s.meteors) gl.uniform4fv(u.uShoot, shootingStars(still ? 12 : 12 + (now - start) / 1000, Math.min(canvas.width / canvas.height, 2.4), shoot));
      // On a phone the words fill the width, so the sun moves clear of them.
      gl.uniform3f(u.uSun, narrow ? Math.max(0.86, s.sunX ?? 0.7) : s.sunX ?? 0.7, narrow && !s.free ? Math.max(0.84, s.sunY ?? 0.62) : s.sunY ?? 0.62, (s.sunR ?? 0.13) * (narrow ? 0.62 : 1));
      gl.uniform3fv(u.uSkyA, c("a")); gl.uniform3fv(u.uSkyB, c("b")); gl.uniform3fv(u.uInk, c("ink")); gl.uniform3fv(u.uFar, c("far")); gl.uniform3fv(u.uFog, c("fog")); gl.uniform3fv(u.uDisc, c("disc"));
      gl.uniform1f(u.uNight, A.night + (B.night - A.night) * f);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || lost || document.hidden || drive?.current?.hidden) { last = 0; return; }
      const gap = now - last;
      if (gap < 15) return;
      if (last && gap > 34 && gap < 250) { if (++slow > 45 && quality > 0.5) { quality *= 0.75; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
      last = now;
      ptr.x += (target.x - ptr.x) * 0.05; ptr.y += (target.y - ptr.y) * 0.05;
      draw(now);
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { target.x = e.clientX / innerWidth - 0.5; target.y = e.clientY / innerHeight - 0.5; } };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; canvas.style.opacity = "0"; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    const ro = new ResizeObserver(() => { size(); if (still) draw(0); });
    size(); draw(start); canvas.dataset.ready = "true";
    io.observe(canvas); ro.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    const redraw = () => draw(0);
    if (still) addEventListener("ix-scene", redraw);
    else { addEventListener("pointermove", onMove, { passive: true }); frame = requestAnimationFrame(loop); }
    return () => {
      cancelAnimationFrame(frame); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", onMove); removeEventListener("ix-scene", redraw);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`ink-landscape ${className}`} />;
}
