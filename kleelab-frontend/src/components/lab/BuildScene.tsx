'use client';

import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildState, stageAt, STAGE_COUNT, INTRO_END } from './buildState';
import { drawLayer } from './layerArt';

const W = 3.2;
const H = 2;

const CHALK = new THREE.Color('#e8eeff');
const SUN = new THREE.Color('#ffd23f');

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ */
/* Background: a cyanotype print, as a full-screen fragment shader.     */
/* ------------------------------------------------------------------ */

const bgVertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const bgFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uDpr;
  uniform float uScroll;
  uniform vec2 uRes;
  uniform vec2 uMouse;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  // Anti-aliased grid line, in CSS pixels.
  float grid(vec2 px, float size, float width) {
    vec2 g = abs(fract(px / size - 0.5) - 0.5) * size;
    float d = min(g.x, g.y);
    return 1.0 - smoothstep(0.0, width, d);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 px = gl_FragCoord.xy / uDpr;
    px.y += uScroll * 0.35;

    // Uneven exposure, the way a real cyanotype prints.
    vec3 deep = vec3(0.024, 0.071, 0.239);
    vec3 prussian = vec3(0.047, 0.141, 0.439);
    float n = fbm(uv * vec2(2.4, 1.5) + vec2(uTime * 0.012, uScroll * 0.00008));
    vec3 col = mix(deep, prussian, smoothstep(0.2, 0.9, n * 0.95 + uv.y * 0.3));

    // A soft lamp that follows the pointer and brings the grid up.
    float md = distance(gl_FragCoord.xy, uMouse) / uDpr;
    float lamp = exp(-(md * md) / (2.0 * 300.0 * 300.0));
    float fine = grid(px, 24.0, 0.9);
    float major = grid(px, 120.0, 1.1);
    vec3 lineCol = vec3(0.56, 0.67, 1.0);
    col += lineCol * (fine * 0.028 + major * 0.06) * (0.55 + 1.9 * lamp);
    col += vec3(0.16, 0.25, 0.7) * lamp * 0.12;

    // Vignette and grain.
    col *= mix(0.68, 1.0, smoothstep(1.15, 0.15, length((uv - 0.5) * vec2(1.25, 1.0))));
    col += (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 113.0) - 0.5) * 0.03;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const drawingBuffer = new THREE.Vector2();

const makeUniforms = () => ({
  uTime: { value: 0 },
  uDpr: { value: 1 },
  uScroll: { value: 0 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uMouse: { value: new THREE.Vector2(-9999, -9999) },
});

function Backdrop() {
  const mesh = useRef<THREE.Mesh>(null);
  const [uniforms] = useState(makeUniforms);
  const mouse = useRef(new THREE.Vector2(0.62, 0.55));

  useFrame((state, delta) => {
    const material = mesh.current?.material as THREE.ShaderMaterial | undefined;
    if (!material) return;
    const u = material.uniforms;
    state.gl.getDrawingBufferSize(drawingBuffer);
    u.uRes.value.copy(drawingBuffer);
    u.uDpr.value = state.gl.getPixelRatio();
    u.uTime.value += delta;
    u.uScroll.value = window.scrollY;
    // Ease the lamp toward the pointer so it trails rather than snaps.
    const tx = buildState.pointerX * 0.5 + 0.5;
    const ty = buildState.pointerY * 0.5 + 0.5;
    mouse.current.x = THREE.MathUtils.damp(mouse.current.x, tx, 4, delta);
    mouse.current.y = THREE.MathUtils.damp(mouse.current.y, ty, 4, delta);
    u.uMouse.value.set(mouse.current.x * drawingBuffer.x, mouse.current.y * drawingBuffer.y);
  });

  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={bgVertex}
        fragmentShader={bgFragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* The build: six layers of one website, assembling stage by stage.    */
/* ------------------------------------------------------------------ */

/** Which layers stay visible once the stack has flattened into the finished site. */
const KEEP_AT_END = [0, 0, 1, 0, 1, 1];

type Layer = {
  group: THREE.Group;
  art: THREE.MeshBasicMaterial;
  glass: THREE.MeshBasicMaterial;
  lift: number;
  glow: number;
};

function Stack({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null);
  const layers = useRef<Layer[]>([]);
  const progress = useRef(0);
  const viewport = useThree((s) => s.viewport);
  const [textures, setTextures] = useState<THREE.CanvasTexture[] | null>(null);

  // Draw after the web fonts load, so the canvas lettering is in the house faces.
  useEffect(() => {
    let alive = true;
    let made: THREE.CanvasTexture[] = [];
    document.fonts.ready.then(() => {
      if (!alive) return;
      made = Array.from({ length: STAGE_COUNT }, (_, i) => {
        const texture = new THREE.CanvasTexture(drawLayer(i));
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        return texture;
      });
      setTextures(made);
    });
    return () => {
      alive = false;
      made.forEach((t) => t.dispose());
    };
  }, []);

  useFrame((state, delta) => {
    const g = root.current;
    if (!g) return;
    const dt = Math.min(delta, 1 / 20);
    progress.current = THREE.MathUtils.damp(progress.current, buildState.progress, 5, dt);
    const p = progress.current;
    const s = stageAt(p);
    const intro = smooth(0, INTRO_END, p);
    const finish = smooth(STAGE_COUNT - 0.7, STAGE_COUNT, s);
    const t = state.clock.elapsedTime;

    // Phones: centred, smaller, sitting in the top half. Wide screens: to the right.
    // On phones the hero copy fills the lower half, so the stack starts small and high, then grows into place.
    const narrow = viewport.width < 6.5;
    const phoneHero = narrow ? 1 - intro : 0;
    const scale = narrow
      ? THREE.MathUtils.lerp(viewport.width / 4.2, viewport.width / 6.2, phoneHero)
      : Math.min(1.3, viewport.width / 7);
    g.scale.setScalar(scale * (0.92 + 0.08 * intro));
    g.position.x = narrow ? 0 : viewport.width * 0.23;
    g.position.y =
      (narrow ? viewport.height * THREE.MathUtils.lerp(0.24, 0.3, phoneHero) : 0.05) +
      (reducedMotion ? 0 : Math.sin(t * 0.7) * 0.04);

    // Tilted, exploded view → upright finished screen.
    const px = reducedMotion ? 0 : buildState.pointerX;
    const py = reducedMotion ? 0 : buildState.pointerY;
    g.rotation.x = THREE.MathUtils.lerp(1.08, Math.PI / 2, finish) - py * 0.07 * (1 - finish);
    g.rotation.y = THREE.MathUtils.lerp(-0.55 + 0.12 * Math.sin(p * Math.PI), 0, finish) + px * 0.14;
    g.rotation.z = THREE.MathUtils.lerp(0.1, 0, finish);

    const gap = THREE.MathUtils.lerp(THREE.MathUtils.lerp(narrow ? 0.62 : 0.95, 0.72, intro), 0.0, finish);

    layers.current.forEach((layer, i) => {
      const built = Math.min(1, Math.max(0, s - i)); // 0 → 1 while this stage is under way
      const active = s >= i && s < i + 1 && finish < 0.5 ? 1 : 0;
      const waiting = (1 - Math.min(1, built * 1.6)) * smooth(INTRO_END * 0.5, INTRO_END, p);
      layer.lift = THREE.MathUtils.damp(layer.lift, waiting * 0.55 + active * 0.08, 6, dt);
      layer.glow = THREE.MathUtils.damp(layer.glow, active, 6, dt);

      layer.group.position.y = (i - (STAGE_COUNT - 1) / 2) * gap + layer.lift * (1 - finish) + i * 0.004;

      // Unbuilt layers are a faint ghost of what is coming.
      // In the hero the whole exploded stack shows; once the stages begin, it resets to ghosts and builds up.
      const staging = smooth(INTRO_END * 0.5, INTRO_END, p);
      const ghost = THREE.MathUtils.lerp(narrow ? 0.55 : 0.8, 0.1 + 0.9 * Math.min(1, built * 1.4), staging);
      const end = THREE.MathUtils.lerp(1, KEEP_AT_END[i], finish);
      layer.art.opacity = ghost * end;
      layer.art.color.copy(CHALK).lerp(SUN, layer.glow);
      layer.glass.opacity = (0.025 + 0.05 * layer.glow) * ghost * (i === 2 ? 1 : end) + (i === 2 ? finish * 0.05 : 0);
    });
  });

  if (!textures) return null;

  return (
    <group ref={root}>
      {textures.map((texture, i) => (
        <group
          key={i}
          ref={(node) => {
            if (!node) return;
            const art = (node.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial;
            const glass = (node.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
            layers.current[i] = layers.current[i] ?? { group: node, art, glass, lift: 0.55, glow: 0 };
            layers.current[i].group = node;
          }}
        >
          {/* Glass sheet behind the drawing. */}
          <mesh rotation-x={-Math.PI / 2} renderOrder={i * 2}>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial
              color="#9db4ff"
              transparent
              opacity={0.03}
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
          {/* The drawing itself, glowing a little. */}
          <mesh rotation-x={-Math.PI / 2} position-y={0.001} renderOrder={i * 2 + 1}>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial
              map={texture}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** The whole canvas. Pauses itself when scrolled out of view. */
export default function BuildScene() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Client-only component (loaded with ssr: false), so window is safe here.
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? 'always' : 'never'}
        camera={{ position: [0, 0, 7.5], fov: 35 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        fallback={<div className="absolute inset-0 bg-prussian-deep" />}
      >
        <Backdrop />
        <Stack reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
