"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, type ThreeElements } from "@react-three/fiber";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
import * as THREE from "three";
import { MotionValue } from "framer-motion";

// ---- Scene config -----------------------------------------------------------
const PARTICLE_COUNT = 3750; // split across 5 shapes (750 each)
const LENS_Z = -5;
const SHAPE_Z = -5;
const CLOUD_CENTER_X = -3; // approx center of the scatter cloud
const CAMERA_TRAVEL = 90; // camera x at scrollYProgress = 1

// Scroll-progress positions (0..1) where the lens and each shape are centered
// on screen. page.tsx measures these from the real DOM.
export type SceneLayout = {
  lensP: number;
  // education, experience, projects, leadership, contact
  shapeP: [number, number, number, number, number];
};

export const DEFAULT_LAYOUT: SceneLayout = {
  lensP: 0.12,
  shapeP: [0.3, 0.5, 0.7, 0.85, 1],
};

// dur = how long (in scroll progress) a particle takes to fly lens -> shape.
// bowY / bowZ = how far this group's tendril bulges out from the lens.
const SHAPES = [
  { id: "education",  color: "#f59e0b", bowY:  4.5, bowZ:  1.5, dur: 0.12 }, // sphere
  { id: "experience", color: "#a78bfa", bowY: -3.5, bowZ: -1.5, dur: 0.2 },  // crescent
  { id: "projects",   color: "#22d3ee", bowY:  2.0, bowZ: -2.0, dur: 0.28 }, // ring
  { id: "leadership", color: "#34d399", bowY: -5.0, bowZ:  1.5, dur: 0.35 }, // pixel block
  { id: "contact",    color: "#f472b6", bowY:  1.0, bowZ: -2.5, dur: 0.4 },  // starburst
] as const;

// ---- Shaders ----------------------------------------------------------------
const vertexShader = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uCameraX;
  uniform float uPixelRatio;
  uniform float uLensP;      // scroll progress at which the lens is centered
  uniform float uShapeP[5];  // scroll progress at which each shape is centered

  // position = raw scatter-cloud position (built-in attribute)
  attribute vec3 aLocal;  // offset inside the final shape (z relative to SHAPE_Z)
  attribute vec4 aMeta;   // x: group 0..4, y: arrival seed, z: flight duration, w: phase
  attribute vec3 aColor;
  attribute vec4 aSpread; // xyz: lateral offset inside the tendril, w: base size
  attribute vec2 aBow;    // how far this particle's tendril bulges (y, z)

  varying vec3 vColor;
  varying float vAlpha;

  const float PI = 3.14159265;
  const float TRAVEL = ${CAMERA_TRAVEL.toFixed(1)};
  const float LENS_Z = ${LENS_Z.toFixed(1)};
  const float SHAPE_Z = ${SHAPE_Z.toFixed(1)};
  const float CLOUD_X = ${CLOUD_CENTER_X.toFixed(1)};

  vec3 bezier(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
    float it = 1.0 - t;
    return it*it*it*a + 3.0*it*it*t*b + 3.0*it*t*t*c + t*t*t*d;
  }

  void main() {
    float group = aMeta.x;
    float seed  = aMeta.y;
    float dur   = aMeta.z;
    float phase = aMeta.w;

    // World positions derived from the measured page layout
    float shapeP = uShapeP[int(group + 0.5)];
    float shapeX = shapeP * TRAVEL;
    float lensX  = uLensP * TRAVEL;
    vec3 shapePos = vec3(shapeX + aLocal.x, aLocal.y, SHAPE_Z + aLocal.z);

    // Each particle lands somewhere between "dur" and just before its shape
    // is centered, so every tendril is populated end to end (a stream).
    float arriveMin = dur;
    float arriveMax = max(arriveMin + 0.02, shapeP - 0.04);
    float arrive = mix(arriveMin, arriveMax, seed);
    float start = arrive - dur;
    float j = clamp((uProgress - start) / dur, 0.0, 1.0);

    // Share of the flight spent on cloud -> lens (rest is lens -> shape)
    float cloudToLens = max(lensX - CLOUD_X, 1.0);
    float tendrilLen = max(shapeX - lensX, 1.0);
    float s1 = clamp(cloudToLens / (cloudToLens + tendrilLen), 0.1, 0.9);

    vec3 raw = position;
    vec3 lens = vec3(lensX, raw.y * 0.06, LENS_Z + (raw.z - LENS_Z) * 0.06);
    vec3 drift = vec3(
      sin(uTime * 0.40 + phase * 6.283),
      cos(uTime * 0.35 + phase * 12.57),
      sin(uTime * 0.30 + phase * 9.42)
    ) * 0.18;

    vec3 p;
    float pulse = 1.0;

    if (j < s1) {
      // Segment 1: scatter cloud -> lens (accelerating funnel)
      float t = j / s1;
      float e = t * t;
      p = mix(raw + drift * (1.0 - e), lens, e);
    } else {
      // Segment 2: lens -> branching tendril -> final shape
      float t = (j - s1) / (1.0 - s1);

      vec3 P0 = lens;
      vec3 P3 = shapePos;
      float L = P3.x - P0.x;
      vec3 P1 = P0 + vec3(L * 0.35, aBow.x, aBow.y);
      vec3 P2 = P3 + vec3(-L * 0.30, -aBow.x * 0.2, -aBow.y * 0.2);

      p = bezier(P0, P1, P2, P3, t);

      // Thin at the lens, fuller mid-flight, zero at the end so particles
      // land exactly on their shape point
      float width = (0.05 + 0.28 * sin(PI * t))
                  * (1.0 - smoothstep(0.70, 1.0, t))
                  * smoothstep(0.0, 0.08, t);
      p += aSpread.xyz * width;

      p.y += sin(t * 25.0 - uTime * 2.0 + phase * 6.283) * 0.05 * (1.0 - smoothstep(0.8, 1.0, t));
      pulse = 0.75 + 0.25 * sin(t * 18.0 - uTime * 3.0 + phase * 6.283);
    }

    // Idle shimmer once settled
    p += drift * 0.15 * smoothstep(0.95, 1.0, j);

    // "Shrink": particles get smaller as they lock into their shape
    float shrink = mix(1.0, 0.45, smoothstep(0.75, 1.0, j));
    float size = aSpread.w * shrink;

    // Unlabelled data is cool grey-blue; takes its category color after the lens
    vec3 neutral = mix(aColor, vec3(0.6, 0.7, 0.95), 0.55);
    vColor = mix(neutral, aColor, smoothstep(s1 * 0.6, s1 + 0.1, j));

    // Settled shapes far from the camera dim; the one in view glows
    float inView = smoothstep(20.0, 5.0, abs(shapeX - uCameraX));
    float settledDim = mix(1.0, mix(0.3, 1.0, inView), smoothstep(0.85, 1.0, j));
    vAlpha = 0.9 * pulse * settledDim;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(size * 70.0 * uPixelRatio / -mv.z, 1.0, 28.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;

    float alpha = smoothstep(0.5, 0.1, r) * vAlpha;
    vec3 col = mix(vColor, vec3(1.0), smoothstep(0.3, 0.0, r) * 0.7);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ---- Particle data (built once; layout-independent) -------------------------
const gauss = (sd: number) => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * sd;

const CLUSTERS: Array<[number, number, number]> = [
  [-5.5, 2.5, -5],
  [-6.5, -2, -4],
  [-2.5, -3, -6.5],
  [-3, 1, -5],
];

function buildParticles() {
  const raw = new Float32Array(PARTICLE_COUNT * 3);
  const local = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const meta = new Float32Array(PARTICLE_COUNT * 4);
  const spread = new Float32Array(PARTICLE_COUNT * 4);
  const bow = new Float32Array(PARTICLE_COUNT * 2);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    const i4 = i * 4;
    const i2 = i * 2;
    const g = i % SHAPES.length;
    const cfg = SHAPES[g];
    const color = new THREE.Color(cfg.color);

    // 1) Raw scatter cloud: a few loose clusters + uniform noise
    if (Math.random() < 0.75) {
      const c = CLUSTERS[Math.floor(Math.random() * CLUSTERS.length)];
      raw[i3] = c[0] + gauss(1.6);
      raw[i3 + 1] = c[1] + gauss(1.4);
      raw[i3 + 2] = c[2] + gauss(1.4);
    } else {
      raw[i3] = -8 + Math.random() * 10;
      raw[i3 + 1] = (Math.random() - 0.5) * 10;
      raw[i3 + 2] = -9 + Math.random() * 8;
    }

    // 2) Offset inside the final shape (shape center is applied in the shader)
    let lx = 0, ly = 0, lz = 0;
    if (g === 0) {
      // Sphere shell
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2.2 + (Math.random() - 0.5) * 0.1;
      lx = Math.sin(phi) * Math.cos(theta) * r;
      ly = Math.sin(phi) * Math.sin(theta) * r;
      lz = Math.cos(phi) * r;
    } else if (g === 1) {
      // Crescent: thick arc that tapers at both tips
      const t = Math.random();
      const a = (0.45 + 1.1 * t) * Math.PI;
      const thickness = 1.3 * Math.sin(Math.PI * t) + 0.1;
      const r = 3 + (Math.random() - 0.5) * thickness;
      lx = Math.cos(a) * r;
      ly = Math.sin(a) * r;
      lz = (Math.random() - 0.5) * 0.4;
    } else if (g === 2) {
      // Ring, face-on
      const a = Math.random() * Math.PI * 2;
      const r = 2.7 + (Math.random() - 0.5) * 0.2;
      lx = Math.cos(a) * r;
      ly = Math.sin(a) * r;
      lz = (Math.random() - 0.5) * 0.15;
    } else if (g === 3) {
      // Pixel block: 7x7 grid with slight jitter
      const gx = Math.floor(Math.random() * 7) - 3;
      const gy = Math.floor(Math.random() * 7) - 3;
      lx = gx * 0.5 + (Math.random() - 0.5) * 0.24;
      ly = gy * 0.5 + (Math.random() - 0.5) * 0.24;
      lz = (Math.random() - 0.5) * 0.1;
    } else {
      // Starburst "connection hub": dense core + 8 spokes + node dots at the tips
      const roll = Math.random();
      const spoke = Math.floor(Math.random() * 8) * (Math.PI / 4);
      if (roll < 0.18) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.9;
        lx = Math.cos(a) * r;
        ly = Math.sin(a) * r;
      } else if (roll < 0.3) {
        lx = Math.cos(spoke) * 6.4 + gauss(0.25);
        ly = Math.sin(spoke) * 6.4 + gauss(0.25);
      } else {
        const a = spoke + gauss(0.02);
        const r = 1 + Math.pow(Math.random(), 0.8) * 5.4;
        lx = Math.cos(a) * r;
        ly = Math.sin(a) * r;
      }
      lz = (Math.random() - 0.5) * 0.3;
    }
    local[i3] = lx;
    local[i3 + 1] = ly;
    local[i3 + 2] = lz;

    // 3) Per-particle constants. Arrival timing is resolved in the shader
    //    from the measured layout, so only the random seed lives here.
    meta[i4] = g;
    meta[i4 + 1] = Math.random();
    meta[i4 + 2] = cfg.dur;
    meta[i4 + 3] = Math.random();

    spread[i4] = gauss(1);
    spread[i4 + 1] = gauss(1);
    spread[i4 + 2] = gauss(1);
    spread[i4 + 3] = 0.7 + Math.random() * 0.8;

    bow[i2] = cfg.bowY + (Math.random() - 0.5) * 0.6;
    bow[i2 + 1] = cfg.bowZ + (Math.random() - 0.5) * 0.6;

    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;
  }
  return { raw, local, colors, meta, spread, bow };
}

// ---- Components -------------------------------------------------------------
type Props = {
  scrollYProgress: MotionValue<number>;
  layout?: SceneLayout;
};

function ParticleStream({ scrollYProgress, layout = DEFAULT_LAYOUT }: Props) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const smooth = useRef(0);
  const layoutRef = useRef(layout);
  layoutRef.current = layout; // read every frame; no rebuild when it changes

  const data = useMemo(buildParticles, []);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uCameraX: { value: 0 },
      uPixelRatio: { value: 1 },
      uLensP: { value: DEFAULT_LAYOUT.lensP },
      uShapeP: { value: [...DEFAULT_LAYOUT.shapeP] },
    }),
    []
  );

  useFrame(({ camera, clock, gl }, delta) => {
    // Damp the raw scroll value so the stream glides instead of jittering
    smooth.current = THREE.MathUtils.damp(smooth.current, scrollYProgress.get(), 5, delta);
    const p = smooth.current;

    camera.position.x = p * CAMERA_TRAVEL;

    const m = materialRef.current;
    if (m) {
      const L = layoutRef.current;
      m.uniforms.uProgress.value = p;
      m.uniforms.uTime.value = clock.elapsedTime;
      m.uniforms.uCameraX.value = camera.position.x;
      m.uniforms.uPixelRatio.value = gl.getPixelRatio();
      m.uniforms.uLensP.value = L.lensP;
      for (let k = 0; k < 5; k++) m.uniforms.uShapeP.value[k] = L.shapeP[k];
    }
  });

  return (
    // frustumCulled={false}: positions are computed in the shader, so the
    // CPU-side bounding sphere (raw cloud only) would wrongly cull the stream
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.raw, 3]} />
        <bufferAttribute attach="attributes-aLocal" args={[data.local, 3]} />
        <bufferAttribute attach="attributes-aMeta" args={[data.meta, 4]} />
        <bufferAttribute attach="attributes-aColor" args={[data.colors, 3]} />
        <bufferAttribute attach="attributes-aSpread" args={[data.spread, 4]} />
        <bufferAttribute attach="attributes-aBow" args={[data.bow, 2]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function DataVizBackground({ scrollYProgress, layout }: Props) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-[#05070d]" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 15], fov: 45 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <ParticleStream scrollYProgress={scrollYProgress} layout={layout} />
      </Canvas>
    </div>
  );
}
