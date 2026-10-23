/**
 * Hyperspeed - WebGL 3D Light Speed Streaks Component
 * Based on React Bits Hyperspeed (Three.js variant)
 * Converted to high-performance Vanilla JavaScript for GMAK Gaming Gear
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define(['three'], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('three'));
  } else {
    root.Hyperspeed = factory(root.THREE);
  }
})(typeof self !== 'undefined' ? self : this, function (THREE) {
  'use strict';

  if (!THREE) {
    console.error('Hyperspeed requires Three.js to be loaded first.');
    return null;
  }

  const TRAVEL = 400;
  const MAX_CARS = 160;
  const MAX_POLES = 80;
  const MAX_DUST = 1500;
  const MAX_COLORS = 8;
  const CURVES = ['straight', 'gentle', 'winding', 'hills', 'racing', 'deep'];

  const THEMES = {
    dark: {
      background: 'transparent',
      road: '#08080a',
      lines: '#25252d',
      tail: ['#d856bf', '#6750a2', '#c247ac'],
      head: ['#03b3c3', '#0e5ea5', '#324555'],
      poles: ['#03b3c3'],
      dust: '#ffffff'
    },
    light: {
      background: 'transparent',
      road: '#f1f5f9',
      lines: '#94a3b8',
      tail: ['#c026d3', '#7c3aed', '#db2777'],
      head: ['#0284c7', '#0369a1', '#0d9488'],
      poles: ['#0284c7'],
      dust: '#64748b'
    }
  };

  const BEND = /* glsl */ `
    uniform float uTime;
    uniform float uCurvature;
    uniform vec4 uCurveA;
    uniform float uCurveB;
    uniform float uFogNear;
    uniform float uFogFar;
    uniform float uPixel;
    #define PI 3.14159265358979
    float nsin(float v) { return sin(v) * 0.5 + 0.5; }
    vec3 gentle(float p) {
      return vec3(
        cos(p * PI * 5.0 + uTime) * 25.0 - cos(0.02 * PI * 5.0 + uTime) * 25.0,
        sin(p * PI * 2.0 + PI * 0.5 + uTime) * 15.0 - sin(0.02 * PI * 2.0 + PI * 0.5 + uTime) * 15.0,
        0.0
      );
    }
    float windX(float p) { return cos(PI * p * 4.0 + uTime) * 25.0 + pow(cos(PI * p * 8.0 + uTime * 2.0), 2.0) * 5.0; }
    float windY(float p) { return -nsin(PI * p * 8.0 + uTime) * 10.0 - pow(nsin(PI * p + uTime / 8.0), 5.0) * 10.0; }
    vec3 winding(float p) { return vec3(windX(p) - windX(0.0125), windY(p) - windY(0.0125), 0.0); }
    vec3 hills(float p) {
      return vec3(
        cos(p * PI * 3.0 + uTime) * 30.0 - cos(0.02 * PI * 3.0 + uTime) * 30.0,
        nsin(p * PI * 6.0 + uTime) * 30.0 - nsin(0.02 * PI * 6.0 + uTime) * 30.0,
        nsin(p * PI * 10.0 + uTime) * 20.0 - nsin(0.02 * PI * 10.0 + uTime) * 20.0
      );
    }
    vec3 racing(float p) {
      return vec3(
        sin(p * PI * 2.0 + uTime) * 35.0 - sin(0.0125 * PI * 2.0 + uTime) * 35.0,
        sin(p * PI * 3.0 + uTime) * 10.0 - sin(0.0125 * PI * 3.0 + uTime) * 10.0,
        0.0
      );
    }
    float deepX(float p) { return sin(p * PI * 4.0 + uTime) * 10.0; }
    float deepY(float p) { return pow(abs(p * 10.0), 2.0) + sin(p * PI * 8.0 + uTime) * 20.0; }
    vec3 deep(float p) { return vec3(deepX(p) - deepX(0.02), deepY(p) - deepY(0.02), 0.0); }
    vec3 bend(float p) {
      vec3 d = gentle(p) * uCurveA.x + winding(p) * uCurveA.y + hills(p) * uCurveA.z + racing(p) * uCurveA.w + deep(p) * uCurveB;
      return d * uCurvature;
    }
  `;

  const STREAK_VERTEX = /* glsl */ `
    ${BEND}
    attribute vec4 aSeedA;
    attribute vec4 aSeedB;
    attribute float aPair;
    attribute float aTone;
    uniform float uTravel;
    uniform float uRoadX;
    uniform float uRoadWidth;
    uniform float uLanes;
    uniform float uDirection;
    uniform vec2 uSpeedRange;
    uniform float uTrail;
    uniform float uStretch;
    uniform float uSize;
    uniform float uRadiusScale;
    uniform float uMirror;
    uniform vec3 uColors[${MAX_COLORS}];
    uniform float uColorCount;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vColor;
    varying float vFog;
    varying float vAbove;
    varying float vThin;
    void main() {
      float laneWidth = uRoadWidth / uLanes;
      float lane = min(floor(aSeedA.x * uLanes), uLanes - 1.0);
      float laneX = (lane + 0.5) * laneWidth - uRoadWidth * 0.5 + (aSeedA.y - 0.5) * 0.5 * laneWidth;
      float carWidth = mix(0.3, 0.5, aSeedA.z) * laneWidth;
      float radius = mix(0.05, 0.14, aSeedA.w) * uSize;
      float len = mix(0.03, 0.2, aSeedB.x) * uTravel * uTrail * (1.0 + uStretch);
      float speed = mix(uSpeedRange.x, uSpeedRange.y, aSeedB.y) * uDirection;
      vec3 center = vec3(
        uRoadX + laneX + aPair * carWidth,
        aSeedB.w * 0.8 + radius * 1.3,
        position.z * len + len - mod(uTime * speed + aSeedB.z * uTravel, uTravel)
      );
      vAbove = center.y;
      center.y = mix(center.y, -center.y * 1.8, uMirror);
      center += bend(abs(center.z / uTravel));
      float depth = max(0.1, -(modelViewMatrix * vec4(center, 1.0)).z);
      float wanted = radius * uRadiusScale;
      float shown = max(wanted, depth * uPixel * 0.75);
      vThin = wanted / shown;
      vec3 p = center + vec3(position.x * shown, position.y * shown * mix(1.0, 2.2, uMirror), 0.0);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vec3 n = normal;
      n.y *= 1.0 - 2.0 * uMirror;
      vNormal = normalize(normalMatrix * n);
      vView = -mv.xyz;
      vUv = uv;
      vColor = uColors[int(min(floor(aTone * uColorCount), uColorCount - 1.0))];
      vFog = smoothstep(uFogNear, uFogFar, -mv.z);
    }
  `;

  const STREAK_FRAGMENT = /* glsl */ `
    uniform vec2 uFade;
    uniform float uIntensity;
    uniform float uSharp;
    uniform float uCore;
    uniform float uMirror;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vColor;
    varying float vFog;
    varying float vAbove;
    varying float vThin;
    void main() {
      float facing = abs(dot(normalize(vNormal), normalize(vView)));
      float alpha = pow(facing, uSharp) * smoothstep(uFade.x, uFade.y, vUv.x) * uIntensity * vThin * (1.0 - vFog);
      alpha *= mix(1.0, exp(-vAbove * 0.9), uMirror);
      if (alpha < 0.003) discard;
      gl_FragColor = vec4(mix(vColor, vec3(1.0), pow(facing, 12.0) * uCore), min(alpha, 1.0));
    }
  `;

  const POLE_VERTEX = /* glsl */ `
    ${BEND}
    attribute vec4 aSeed;
    attribute float aIndex;
    attribute float aSide;
    uniform float uTravel;
    uniform float uCount;
    uniform float uEdge;
    uniform float uHeight;
    uniform float uRadiusScale;
    uniform float uMirror;
    uniform vec3 uColors[${MAX_COLORS}];
    uniform float uColorCount;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vColor;
    varying float vFog;
    varying float vAbove;
    varying float vHeight;
    varying float vThin;
    void main() {
      vHeight = position.y + 0.5;
      float width = mix(0.08, 0.22, aSeed.y);
      float height = mix(1.3, 1.9, aSeed.z) * uHeight;
      float spacing = uTravel / max(uCount, 1.0);
      vec3 center = vec3(
        aSide * uEdge,
        vHeight * height,
        -uTravel + mod(uTime * 120.0 + (aIndex + aSeed.x * 0.6) * spacing, uTravel)
      );
      vAbove = center.y;
      center.y = mix(center.y, -center.y * 1.6, uMirror);
      center += bend(abs(center.z / uTravel));
      float depth = max(0.1, -(modelViewMatrix * vec4(center, 1.0)).z);
      float wanted = width * uRadiusScale;
      float shown = max(wanted, depth * uPixel * 0.75);
      vThin = wanted / shown;
      vec3 p = center + vec3(position.x * shown, 0.0, position.z * shown);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vNormal = normalize(normalMatrix * normal);
      vView = -mv.xyz;
      vColor = uColors[int(min(floor(aSeed.w * uColorCount), uColorCount - 1.0))];
      vFog = smoothstep(uFogNear, uFogFar, -mv.z);
    }
  `;

  const POLE_FRAGMENT = /* glsl */ `
    uniform float uIntensity;
    uniform float uSharp;
    uniform float uCore;
    uniform float uMirror;
    varying vec3 vNormal;
    varying vec3 vView;
    varying vec3 vColor;
    varying float vFog;
    varying float vAbove;
    varying float vHeight;
    varying float vThin;
    void main() {
      float facing = abs(dot(normalize(vNormal), normalize(vView)));
      float ends = smoothstep(0.0, 0.08, vHeight) * smoothstep(1.0, 0.9, vHeight);
      float alpha = pow(facing, uSharp) * ends * uIntensity * vThin * (1.0 - vFog);
      alpha *= mix(1.0, exp(-vAbove * 0.6), uMirror);
      if (alpha < 0.003) discard;
      gl_FragColor = vec4(mix(vColor, vec3(1.0), pow(facing, 12.0) * uCore), min(alpha, 1.0));
    }
  `;

  const DUST_VERTEX = /* glsl */ `
    ${BEND}
    attribute vec4 aSeed;
    attribute float aEnd;
    uniform float uTravel;
    uniform float uStretch;
    uniform float uSpread;
    varying float vAlpha;
    void main() {
      float x = (aSeed.x - 0.5) * uSpread;
      float y = mix(1.0, 42.0, aSeed.y * aSeed.y);
      float speed = mix(140.0, 260.0, aSeed.w);
      float z = -uTravel + mod(uTime * speed + aSeed.z * uTravel, uTravel);
      float len = (0.6 + uStretch * 7.0) * mix(0.6, 1.4, aSeed.w);
      vec3 p = vec3(x, y, z + aEnd * len);
      p += bend(abs(p.z / uTravel));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vAlpha = aEnd * (1.0 - smoothstep(uFogNear, uFogFar, -mv.z));
    }
  `;

  const DUST_FRAGMENT = /* glsl */ `
    uniform vec3 uColor;
    uniform float uIntensity;
    varying float vAlpha;
    void main() {
      gl_FragColor = vec4(uColor, vAlpha * uIntensity);
    }
  `;

  const ROAD_VERTEX = /* glsl */ `
    ${BEND}
    uniform float uTravel;
    uniform float uWidth;
    varying vec2 vRoad;
    varying float vFog;
    void main() {
      vec3 p = position;
      p.x *= uWidth;
      vRoad = vec2(p.x, p.z);
      p += bend(abs(p.z / uTravel));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vFog = smoothstep(uFogNear, uFogFar, -mv.z);
    }
  `;

  const ROAD_FRAGMENT = /* glsl */ `
    uniform float uTime;
    uniform vec3 uRoadColor;
    uniform vec3 uLineColor;
    uniform vec3 uBackground;
    uniform float uRoadWidth;
    uniform float uMedian;
    uniform float uLanes;
    uniform float uTransparent;
    uniform float uOpacity;
    varying vec2 vRoad;
    varying float vFog;
    float stripe(float d, float w) {
      float aa = fwidth(d) * 1.2;
      return 1.0 - smoothstep(w - aa, w + aa, d);
    }
    void main() {
      float rx = abs(vRoad.x) - uMedian * 0.5;
      vec3 color = rx < 0.0 ? mix(uRoadColor, uLineColor, 0.12) : uRoadColor;
      if (rx >= 0.0) {
        float laneWidth = uRoadWidth / uLanes;
        float shoulder = max(stripe(abs(rx - 0.3), 0.07), stripe(abs(rx - (uRoadWidth - 0.3)), 0.07));
        float nearest = floor(rx / laneWidth + 0.5);
        float inner = step(0.5, nearest) * step(nearest, uLanes - 0.5);
        float dash = step(0.5, fract((vRoad.y - uTime * 120.0) / 14.0));
        float marks = max(shoulder, stripe(abs(rx - nearest * laneWidth), 0.06) * inner * dash);
        color = mix(color, uLineColor, marks);
      }
      float alpha = mix(1.0, 1.0 - vFog, uTransparent) * uOpacity;
      gl_FragColor = vec4(mix(color, uBackground, vFog * (1.0 - uTransparent)), alpha);
    }
  `;

  const QUAD_VERTEX = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const DOWN_FRAGMENT = /* glsl */ `
    uniform sampler2D uTexture;
    uniform vec2 uTexel;
    varying vec2 vUv;
    vec4 tap(vec2 offset) {
      return min(texture2D(uTexture, vUv + uTexel * offset), vec4(1.0));
    }
    void main() {
      vec4 sum = tap(vec2(0.0)) * 4.0 + tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
      gl_FragColor = sum * 0.125;
    }
  `;

  const TENT = /* glsl */ `
    uniform sampler2D uTexture;
    uniform vec2 uTexel;
    varying vec2 vUv;
    vec4 tent() {
      vec4 sum = texture2D(uTexture, vUv + uTexel * vec2(-1.0, 0.0));
      sum += texture2D(uTexture, vUv + uTexel * vec2(1.0, 0.0));
      sum += texture2D(uTexture, vUv + uTexel * vec2(0.0, -1.0));
      sum += texture2D(uTexture, vUv + uTexel * vec2(0.0, 1.0));
      sum += texture2D(uTexture, vUv + uTexel * vec2(-0.5, -0.5)) * 2.0;
      sum += texture2D(uTexture, vUv + uTexel * vec2(0.5, -0.5)) * 2.0;
      sum += texture2D(uTexture, vUv + uTexel * vec2(-0.5, 0.5)) * 2.0;
      sum += texture2D(uTexture, vUv + uTexel * vec2(0.5, 0.5)) * 2.0;
      return sum / 12.0;
    }
  `;

  const UP_FRAGMENT = /* glsl */ `
    ${TENT}
    void main() {
      gl_FragColor = tent();
    }
  `;

  const BLOOM_FRAGMENT = /* glsl */ `
    ${TENT}
    uniform float uStrength;
    uniform float uCeiling;
    uniform float uLight;
    void main() {
      vec4 color = tent() * uStrength;
      float peak = max(uLight > 0.5 ? color.a : max(color.r, max(color.g, color.b)), 0.0001);
      color *= uCeiling * (1.0 - exp(-peak / uCeiling)) / peak;
      gl_FragColor = uLight > 0.5 ? color : vec4(color.rgb, 0.0);
    }
  `;

  let colorContext = null;

  const toRgb = color => {
    colorContext = colorContext ?? document.createElement('canvas').getContext('2d');
    if (!colorContext) return [1, 1, 1];
    colorContext.fillStyle = '#000000';
    colorContext.fillStyle = color;
    const value = String(colorContext.fillStyle);
    if (value.startsWith('#')) {
      const hex = parseInt(value.slice(1, 7), 16);
      return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    }
    const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
    return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
  };

  const fillPalette = (uniform, count, colors) => {
    const list = colors.length ? colors : ['#ffffff'];
    for (let i = 0; i < MAX_COLORS; i++) uniform.value[i].fromArray(toRgb(list[i % list.length]));
    count.value = Math.min(list.length, MAX_COLORS);
  };

  const instanced = source => {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setIndex(source.index);
    Object.entries(source.attributes).forEach(([name, attribute]) => geometry.setAttribute(name, attribute));
    return geometry;
  };

  const nsin = value => Math.sin(value) * 0.5 + 0.5;
  const windX = (q, t) => Math.cos(Math.PI * q * 4 + t) * 25 + Math.cos(Math.PI * q * 8 + t * 2) ** 2 * 5;
  const windY = (q, t) => -nsin(Math.PI * q * 8 + t) * 10 - nsin(Math.PI * q + t / 8) ** 5 * 10;
  const deepX = (q, t) => Math.sin(q * Math.PI * 4 + t) * 10;
  const deepY = (q, t) => Math.abs(q * 10) ** 2 + Math.sin(q * Math.PI * 8 + t) * 20;

  const curveShapes = (p, t) => {
    const { PI, cos, sin } = Math;
    return [
      [
        cos(p * PI * 5 + t) * 25 - cos(0.02 * PI * 5 + t) * 25,
        sin(p * PI * 2 + PI * 0.5 + t) * 15 - sin(0.02 * PI * 2 + PI * 0.5 + t) * 15,
        0
      ],
      [windX(p, t) - windX(0.0125, t), windY(p, t) - windY(0.0125, t), 0],
      [
        cos(p * PI * 3 + t) * 30 - cos(0.02 * PI * 3 + t) * 30,
        nsin(p * PI * 6 + t) * 30 - nsin(0.02 * PI * 6 + t) * 30,
        nsin(p * PI * 10 + t) * 20 - nsin(0.02 * PI * 10 + t) * 20
      ],
      [
        sin(p * PI * 2 + t) * 35 - sin(0.0125 * PI * 2 + t) * 35,
        sin(p * PI * 3 + t) * 10 - sin(0.0125 * PI * 3 + t) * 10,
        0
      ],
      [deepX(p, t) - deepX(0.02, t), deepY(p, t) - deepY(0.02, t), 0]
    ];
  };

  const lookShapes = (t, curvature) => {
    const p = 0.025;
    const [gentle, , hills, racing] = curveShapes(p, t);
    return [
      [gentle[0] * curvature * 2, gentle[1] * curvature * 0.4, -3],
      [(windX(p, t) - windX(p + 0.007, t)) * curvature * -2, (windY(p, t) - windY(p + 0.007, t)) * curvature * -5, -10],
      [hills[0] * curvature * 2, hills[1] * curvature * 2, hills[2] * curvature * 2 - 5],
      [racing[0] * curvature, racing[1] * curvature, -5],
      [(deepX(p, t) - deepX(p + 0.01, t)) * curvature * -2, (deepY(p, t) - deepY(p + 0.01, t)) * curvature * -4, -10]
    ];
  };

  class Hyperspeed {
    constructor(container, options = {}) {
      if (!container) throw new Error('Hyperspeed container is required');
      this.container = container;

      const theme = options.theme || 'dark';
      const palette = THEMES[theme] ?? THEMES.dark;

      this.settings = {
        light: theme === 'light',
        curve: CURVES.includes(options.curve) ? options.curve : 'winding',
        curvature: Math.max(0, options.curvature ?? 1),
        speed: Math.max(0, options.speed ?? 1),
        boost: Math.max(1, options.boost ?? 3),
        fov: Math.min(170, Math.max(20, options.fov ?? 90)),
        boostFov: Math.min(170, Math.max(20, options.boostFov ?? 130)),
        lanes: Math.max(1, Math.round(options.lanes ?? 3)),
        roadWidth: Math.max(1, options.roadWidth ?? 10),
        medianWidth: Math.max(0, options.medianWidth ?? 2),
        density: Math.min(MAX_CARS, Math.max(0, Math.round(options.density ?? 40))),
        trailLength: Math.max(0.05, options.trailLength ?? 1),
        lightSize: Math.max(0.1, options.lightSize ?? 1),
        poles: Math.min(MAX_POLES, Math.max(0, Math.round(options.poles ?? 20))),
        poleHeight: Math.max(0.1, options.poleHeight ?? 1),
        dust: Math.min(MAX_DUST, Math.max(0, Math.round(options.dust ?? 100))),
        glow: Math.max(0, options.glow ?? 0.6),
        reflections: Math.max(0, options.reflections ?? 0.5),
        steer: Math.max(0, options.steer ?? 0.35),
        tailColors: options.tailColors?.length ? options.tailColors : palette.tail,
        headColors: options.headColors?.length ? options.headColors : palette.head,
        poleColors: options.poleColors?.length ? options.poleColors : palette.poles,
        roadColor: options.roadColor ?? palette.road,
        roadOpacity: Math.min(1, Math.max(0, options.roadOpacity ?? 0.1)),
        lineColor: options.lineColor ?? palette.lines,
        background: options.background ?? palette.background,
        dustColor: palette.dust,
        interactive: options.interactive ?? true,
        boosting: options.boosting ?? false
      };

      this.callbacks = {
        onBoostStart: options.onBoostStart,
        onBoostEnd: options.onBoostEnd
      };

      this.init();
    }

    init() {
      const container = this.container;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      this.reduce = reduce;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (THREE.LinearSRGBColorSpace) {
        renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      }
      renderer.autoClear = false;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);
      this.renderer = renderer;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(this.settings.fov, 1, 0.1, 10000);
      camera.position.set(0, 8, -5);
      this.scene = scene;
      this.camera = camera;

      const shared = {
        uTime: { value: 0 },
        uCurvature: { value: 1 },
        uCurveA: { value: new THREE.Vector4() },
        uCurveB: { value: 0 },
        uFogNear: { value: TRAVEL * 0.22 },
        uFogFar: { value: TRAVEL * 0.95 },
        uTravel: { value: TRAVEL },
        uStretch: { value: 0 },
        uPixel: { value: 0.001 }
      };
      this.shared = shared;
      const disposables = [];
      const effectMaterials = [];
      this.disposables = disposables;
      this.effectMaterials = effectMaterials;

      const material = (vertexShader, fragmentShader, uniforms, options = {}) => {
        const created = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: { ...shared, ...uniforms },
          transparent: true,
          depthWrite: false,
          ...options
        });
        disposables.push(created);
        return created;
      };

      const swatches = () => ({
        value: Array.from({ length: MAX_COLORS }, () => new THREE.Vector3(1, 1, 1))
      });

      const roadGeometry = new THREE.PlaneGeometry(1, TRAVEL, 1, 220);
      roadGeometry.rotateX(-Math.PI / 2);
      roadGeometry.translate(0, 0, -TRAVEL / 2);
      disposables.push(roadGeometry);
      const roadUniforms = {
        uWidth: { value: 1 },
        uRoadColor: { value: new THREE.Vector3() },
        uLineColor: { value: new THREE.Vector3() },
        uBackground: { value: new THREE.Vector3() },
        uRoadWidth: { value: 10 },
        uMedian: { value: 2 },
        uLanes: { value: 3 },
        uTransparent: { value: 0 },
        uOpacity: { value: 1 }
      };
      this.roadUniforms = roadUniforms;
      const roadMaterial = material(ROAD_VERTEX, ROAD_FRAGMENT, roadUniforms, { transparent: true, depthWrite: true });
      this.roadMaterial = roadMaterial;
      const road = new THREE.Mesh(roadGeometry, roadMaterial);
      road.frustumCulled = false;
      road.renderOrder = 0;
      road.layers.enable(1);
      scene.add(road);

      const tube = new THREE.TubeGeometry(
        new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)),
        24,
        1,
        7,
        false
      );
      disposables.push(tube);

      const streakGroup = (direction, fade, speedRange) => {
        const geometry = instanced(tube);
        const seedA = new Float32Array(MAX_CARS * 2 * 4);
        const seedB = new Float32Array(MAX_CARS * 2 * 4);
        const pair = new Float32Array(MAX_CARS * 2);
        const tone = new Float32Array(MAX_CARS * 2);
        for (let i = 0; i < MAX_CARS; i++) {
          const a = [Math.random(), Math.random(), Math.random(), Math.random()];
          const b = [Math.random(), Math.random(), Math.random(), Math.random() * Math.random()];
          const shade = Math.random();
          for (let side = 0; side < 2; side++) {
            const index = i * 2 + side;
            seedA.set(a, index * 4);
            seedB.set(b, index * 4);
            pair[index] = side ? 0.5 : -0.5;
            tone[index] = shade;
          }
        }
        geometry.setAttribute('aSeedA', new THREE.InstancedBufferAttribute(seedA, 4));
        geometry.setAttribute('aSeedB', new THREE.InstancedBufferAttribute(seedB, 4));
        geometry.setAttribute('aPair', new THREE.InstancedBufferAttribute(pair, 1));
        geometry.setAttribute('aTone', new THREE.InstancedBufferAttribute(tone, 1));
        geometry.instanceCount = 0;
        disposables.push(geometry);
        const uniforms = {
          uRoadX: { value: 0 },
          uRoadWidth: { value: 10 },
          uLanes: { value: 3 },
          uDirection: { value: direction },
          uSpeedRange: { value: new THREE.Vector2(...speedRange) },
          uTrail: { value: 1 },
          uSize: { value: 1 },
          uColors: swatches(),
          uColorCount: { value: 1 },
          uFade: { value: new THREE.Vector2(...fade) }
        };
        const layer = (radiusScale, sharp, mirror, order) => {
          const layerMaterial = material(
            STREAK_VERTEX,
            STREAK_FRAGMENT,
            {
              ...uniforms,
              uRadiusScale: { value: radiusScale },
              uSharp: { value: sharp },
              uMirror: { value: mirror },
              uIntensity: { value: 1 },
              uCore: { value: 0 }
            },
            { depthTest: !mirror }
          );
          effectMaterials.push(layerMaterial);
          const mesh = new THREE.Mesh(geometry, layerMaterial);
          mesh.frustumCulled = false;
          mesh.renderOrder = order;
          if (!mirror) mesh.layers.enable(1);
          scene.add(mesh);
          return layerMaterial;
        };
        return {
          geometry,
          uniforms,
          reflection: layer(2.1, 1.2, 1, 1),
          core: layer(1, 0.85, 0, 3)
        };
      };

      this.tail = streakGroup(1, [0, 0.6], [60, 80]);
      this.head = streakGroup(-1, [1, 0.4], [120, 160]);

      const cylinder = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
      disposables.push(cylinder);
      const poleGeometry = instanced(cylinder);
      const poleSeed = new Float32Array(MAX_POLES * 2 * 4);
      const poleIndex = new Float32Array(MAX_POLES * 2);
      const poleSide = new Float32Array(MAX_POLES * 2);
      for (let i = 0; i < MAX_POLES; i++) {
        for (let side = 0; side < 2; side++) {
          const index = i * 2 + side;
          poleSeed.set([Math.random(), Math.random(), Math.random(), Math.random()], index * 4);
          poleIndex[index] = i + (side ? 0.5 : 0);
          poleSide[index] = side ? 1 : -1;
        }
      }
      poleGeometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(poleSeed, 4));
      poleGeometry.setAttribute('aIndex', new THREE.InstancedBufferAttribute(poleIndex, 1));
      poleGeometry.setAttribute('aSide', new THREE.InstancedBufferAttribute(poleSide, 1));
      poleGeometry.instanceCount = 0;
      disposables.push(poleGeometry);
      const poleUniforms = {
        uCount: { value: 20 },
        uEdge: { value: 11 },
        uHeight: { value: 1 },
        uColors: swatches(),
        uColorCount: { value: 1 }
      };
      this.poleUniforms = poleUniforms;
      this.poleGeometry = poleGeometry;
      const poleLayer = (radiusScale, sharp, mirror, order) => {
        const layerMaterial = material(
          POLE_VERTEX,
          POLE_FRAGMENT,
          {
            ...poleUniforms,
            uRadiusScale: { value: radiusScale },
            uSharp: { value: sharp },
            uMirror: { value: mirror },
            uIntensity: { value: 1 },
            uCore: { value: 0 }
          },
          { depthTest: !mirror }
        );
        effectMaterials.push(layerMaterial);
        const mesh = new THREE.Mesh(poleGeometry, layerMaterial);
        mesh.frustumCulled = false;
        mesh.renderOrder = order;
        if (!mirror) mesh.layers.enable(1);
        scene.add(mesh);
        return layerMaterial;
      };
      this.polesLayers = {
        reflection: poleLayer(2.4, 1.2, 1, 1),
        core: poleLayer(1, 0.8, 0, 3)
      };

      const dustGeometry = new THREE.BufferGeometry();
      const dustSeed = new Float32Array(MAX_DUST * 2 * 4);
      const dustEnd = new Float32Array(MAX_DUST * 2);
      for (let i = 0; i < MAX_DUST; i++) {
        const seed = [Math.random(), Math.random(), Math.random(), Math.random()];
        dustSeed.set(seed, i * 8);
        dustSeed.set(seed, i * 8 + 4);
        dustEnd[i * 2 + 1] = 1;
      }
      dustGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_DUST * 2 * 3), 3));
      dustGeometry.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 4));
      dustGeometry.setAttribute('aEnd', new THREE.BufferAttribute(dustEnd, 1));
      dustGeometry.setDrawRange(0, 0);
      disposables.push(dustGeometry);
      this.dustGeometry = dustGeometry;
      const dustUniforms = {
        uSpread: { value: 140 },
        uColor: { value: new THREE.Vector3(1, 1, 1) },
        uIntensity: { value: 0.5 }
      };
      this.dustUniforms = dustUniforms;
      const dustMaterial = material(DUST_VERTEX, DUST_FRAGMENT, dustUniforms);
      effectMaterials.push(dustMaterial);
      const dustLines = new THREE.LineSegments(dustGeometry, dustMaterial);
      dustLines.frustumCulled = false;
      dustLines.renderOrder = 4;
      scene.add(dustLines);

      const hasExt = name => {
        if (renderer.extensions && typeof renderer.extensions.has === 'function') {
          return renderer.extensions.has(name);
        }
        if (renderer.extensions && typeof renderer.extensions.get === 'function') {
          return !!renderer.extensions.get(name);
        }
        return false;
      };
      const floatTargets = hasExt('EXT_color_buffer_float') || hasExt('EXT_color_buffer_half_float');

      const levels = Array.from({ length: 5 }, (_, index) => {
        const target = new THREE.WebGLRenderTarget(1, 1, {
          type: floatTargets ? THREE.HalfFloatType : THREE.UnsignedByteType,
          depthBuffer: index === 0
        });
        disposables.push(target);
        return target;
      });
      this.levels = levels;

      const quadScene = new THREE.Scene();
      const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeometry = new THREE.PlaneGeometry(2, 2);
      disposables.push(quadGeometry);
      const quad = new THREE.Mesh(quadGeometry);
      quad.frustumCulled = false;
      quadScene.add(quad);
      this.quadScene = quadScene;
      this.quadCamera = quadCamera;
      this.quad = quad;

      const blur = (fragmentShader, options) => {
        const created = new THREE.ShaderMaterial({
          vertexShader: QUAD_VERTEX,
          fragmentShader,
          uniforms: {
            uTexture: { value: null },
            uTexel: { value: new THREE.Vector2() },
            uStrength: { value: 1 },
            uCeiling: { value: 1 },
            uLight: { value: 0 }
          },
          depthTest: false,
          depthWrite: false,
          ...options
        });
        disposables.push(created);
        return created;
      };
      const downMaterial = blur(DOWN_FRAGMENT, { blending: THREE.NoBlending });
      const upMaterial = blur(UP_FRAGMENT, {
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneFactor
      });
      const bloomMaterial = blur(BLOOM_FRAGMENT, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor });
      this.downMaterial = downMaterial;
      this.upMaterial = upMaterial;
      this.bloomMaterial = bloomMaterial;

      this.pass = (passMaterial, source, target) => {
        quad.material = passMaterial;
        passMaterial.uniforms.uTexture.value = source.texture;
        passMaterial.uniforms.uTexel.value.set(1 / source.width, 1 / source.height);
        renderer.setRenderTarget(target);
        renderer.render(quadScene, quadCamera);
      };

      this.clearColor = new THREE.Color();
      this.clearAlpha = 0;

      this.state = {
        boost: 0,
        held: false,
        boosted: false,
        fov: this.settings.fov,
        fovVelocity: 0,
        steerX: 0,
        steerY: 0,
        pointerX: 0,
        pointerY: 0,
        weights: [0, 0, 0, 0, 0],
        visible: true
      };

      this.keys = { tail: '', head: '', poles: '', surface: '', light: null };
      this.lookTarget = new THREE.Vector3();
      this.raf = 0;
      this.last = performance.now();
      this.alive = true;

      this.setupEvents();
      this.resize();
    }

    syncColors() {
      const s = this.settings;
      const keys = this.keys;
      const tailKey = s.tailColors.join();
      if (tailKey !== keys.tail) {
        keys.tail = tailKey;
        fillPalette(this.tail.uniforms.uColors, this.tail.uniforms.uColorCount, s.tailColors);
      }
      const headKey = s.headColors.join();
      if (headKey !== keys.head) {
        keys.head = headKey;
        fillPalette(this.head.uniforms.uColors, this.head.uniforms.uColorCount, s.headColors);
      }
      const poleKey = s.poleColors.join();
      if (poleKey !== keys.poles) {
        keys.poles = poleKey;
        fillPalette(this.poleUniforms.uColors, this.poleUniforms.uColorCount, s.poleColors);
      }
      const surfaceKey = [s.roadColor, s.lineColor, s.background, s.dustColor].join();
      if (surfaceKey !== keys.surface) {
        keys.surface = surfaceKey;
        this.roadUniforms.uRoadColor.value.fromArray(toRgb(s.roadColor));
        this.roadUniforms.uLineColor.value.fromArray(toRgb(s.lineColor));
        this.dustUniforms.uColor.value.fromArray(toRgb(s.dustColor));
        const transparent = s.background === 'transparent';
        const backdrop = transparent ? [0, 0, 0] : toRgb(s.background);
        this.roadUniforms.uBackground.value.fromArray(backdrop);
        this.roadUniforms.uTransparent.value = transparent ? 1 : 0;
        this.clearColor.setRGB(...backdrop);
        this.clearAlpha = transparent ? 0 : 1;
      }
      if (keys.light !== s.light) {
        keys.light = s.light;
        this.effectMaterials.forEach(item => {
          item.blending = s.light ? THREE.NormalBlending : THREE.AdditiveBlending;
          item.needsUpdate = true;
        });
        this.bloomMaterial.blendDst = s.light ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor;
        this.bloomMaterial.blendSrcAlpha = s.light ? THREE.OneFactor : THREE.ZeroFactor;
        this.bloomMaterial.blendDstAlpha = s.light ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor;
        this.bloomMaterial.uniforms.uLight.value = s.light ? 1 : 0;
      }
    }

    resize() {
      const container = this.container;
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      this.renderer.setSize(width, height, false);
      this.levels.forEach((target, index) =>
        target.setSize(
          Math.max(1, Math.round(width / 2 ** (index + 1))),
          Math.max(1, Math.round(height / 2 ** (index + 1)))
        )
      );
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.wake();
    }

    frame(now) {
      this.raf = 0;
      if (!this.alive) return;
      const s = this.settings;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
      this.last = now;
      this.syncColors();

      const wanted = (this.state.held && s.interactive) || s.boosting ? 1 : 0;
      this.state.boost += (wanted - this.state.boost) * (1 - Math.exp(-dt / (wanted > this.state.boost ? 0.28 : 0.85)));
      const pace = s.speed * (this.reduce ? 0.3 : 1) * (1 + (s.boost - 1) * this.state.boost);
      this.shared.uTime.value += dt * pace;
      this.shared.uStretch.value = this.state.boost * 1.1;
      this.shared.uCurvature.value = s.curvature;

      const target = CURVES.indexOf(s.curve) - 1;
      const blend = 1 - Math.exp(-dt / 0.6);
      this.state.weights = this.state.weights.map((weight, index) => weight + ((index === target ? 1 : 0) - weight) * blend);
      this.shared.uCurveA.value.set(this.state.weights[0], this.state.weights[1], this.state.weights[2], this.state.weights[3]);
      this.shared.uCurveB.value = this.state.weights[4];

      const halfRoad = s.roadWidth / 2 + s.medianWidth / 2;
      const surface = 0.45 + 0.55 * s.roadOpacity;
      [this.tail, this.head].forEach((group, index) => {
        group.geometry.instanceCount = s.density * 2;
        group.uniforms.uRoadX.value = index ? halfRoad : -halfRoad;
        group.uniforms.uRoadWidth.value = s.roadWidth;
        group.uniforms.uLanes.value = s.lanes;
        group.uniforms.uTrail.value = s.trailLength;
        group.uniforms.uSize.value = s.lightSize;
        group.core.uniforms.uIntensity.value = s.light ? 0.95 : 1 + 0.35 * this.state.boost;
        group.core.uniforms.uCore.value = s.light ? 0 : 0.75;
        group.reflection.uniforms.uIntensity.value = s.reflections * (s.light ? 0.22 : 0.42) * surface;
      });

      this.poleGeometry.instanceCount = s.poles * 2;
      this.poleUniforms.uCount.value = Math.max(1, s.poles);
      this.poleUniforms.uEdge.value = s.roadWidth + s.medianWidth / 2 + 0.8;
      this.poleUniforms.uHeight.value = s.poleHeight;
      this.polesLayers.core.uniforms.uIntensity.value = s.light ? 0.9 : 1;
      this.polesLayers.core.uniforms.uCore.value = s.light ? 0 : 0.6;
      this.polesLayers.reflection.uniforms.uIntensity.value = s.reflections * (s.light ? 0.2 : 0.38) * surface;

      this.dustGeometry.setDrawRange(0, s.dust * 2);
      this.dustUniforms.uIntensity.value = (s.light ? 0.35 : 0.45) * (1 + this.state.boost);
      this.dustUniforms.uSpread.value = (s.roadWidth * 2 + s.medianWidth) * 5;

      this.roadUniforms.uWidth.value = s.roadWidth * 2 + s.medianWidth + 3;
      this.roadUniforms.uRoadWidth.value = s.roadWidth;
      this.roadUniforms.uMedian.value = s.medianWidth;
      this.roadUniforms.uLanes.value = s.lanes;
      this.roadUniforms.uOpacity.value = s.roadOpacity;
      this.roadMaterial.depthWrite = s.roadOpacity > 0.5;

      const fovTarget = this.reduce ? s.fov : s.fov + (s.boostFov - s.fov) * this.state.boost;
      this.state.fovVelocity += ((fovTarget - this.state.fov) * 90 - this.state.fovVelocity * 13) * dt;
      this.state.fov += this.state.fovVelocity * dt;
      this.camera.fov = this.state.fov;
      this.shared.uPixel.value = (2 * Math.tan((this.state.fov * Math.PI) / 360)) / Math.max(1, this.renderer.domElement.height);

      const steerBlend = 1 - Math.exp(-dt / 0.35);
      const follow = s.interactive ? s.steer : 0;
      this.state.steerX += (this.state.pointerX * follow - this.state.steerX) * steerBlend;
      this.state.steerY += (this.state.pointerY * follow - this.state.steerY) * steerBlend;
      this.camera.position.set(this.state.steerX * s.roadWidth * 0.45, 8 - this.state.steerY * 2.5, -5);

      const looks = lookShapes(this.shared.uTime.value, s.curvature);
      const straight = 1 - this.state.weights.reduce((sum, weight) => sum + weight, 0);
      this.lookTarget.set(0, 0, -10 * straight);
      looks.forEach((look, index) => {
        this.lookTarget.x += look[0] * this.state.weights[index];
        this.lookTarget.y += look[1] * this.state.weights[index];
        this.lookTarget.z += look[2] * this.state.weights[index];
      });
      this.lookTarget.x += this.state.steerX * 2.5;
      this.lookTarget.add(this.camera.position);
      this.camera.lookAt(this.lookTarget);
      this.camera.updateProjectionMatrix();

      this.renderer.setRenderTarget(null);
      this.renderer.setClearColor(this.clearColor, this.clearAlpha);
      this.renderer.clear();
      this.renderer.render(this.scene, this.camera);

      if (s.glow > 0) {
        const pixel = this.shared.uPixel.value;
        this.shared.uPixel.value = pixel * (this.renderer.domElement.height / this.levels[0].height);
        this.camera.layers.set(1);
        this.roadMaterial.colorWrite = false;
        this.renderer.setRenderTarget(this.levels[0]);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.clear();
        this.renderer.render(this.scene, this.camera);
        this.roadMaterial.colorWrite = true;
        this.camera.layers.set(0);
        this.shared.uPixel.value = pixel;
        for (let i = 1; i < this.levels.length; i++) this.pass(this.downMaterial, this.levels[i - 1], this.levels[i]);
        for (let i = this.levels.length - 1; i > 1; i--) this.pass(this.upMaterial, this.levels[i], this.levels[i - 1]);
        this.bloomMaterial.uniforms.uStrength.value = s.glow * (s.light ? 0.5 : 1.4);
        this.bloomMaterial.uniforms.uCeiling.value = s.glow * (s.light ? 0.3 : 0.5);
        this.pass(this.bloomMaterial, this.levels[1], null);
      }

      if (this.state.visible) this.raf = requestAnimationFrame(this.frame.bind(this));
    }

    wake() {
      if (this.raf || !this.alive || !this.state.visible) return;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame.bind(this));
    }

    setHeld(held) {
      if (this.state.held === held) return;
      this.state.held = held;
      if (!this.settings.interactive) return;
      if (held) this.callbacks.onBoostStart?.();
      else this.callbacks.onBoostEnd?.();
    }

    setBoosting(boosting) {
      this.settings.boosting = !!boosting;
      this.wake();
    }

    updateTheme(theme) {
      const palette = THEMES[theme] ?? THEMES.dark;
      this.settings.light = theme === 'light';
      this.settings.roadColor = palette.road;
      this.settings.lineColor = palette.lines;
      this.settings.dustColor = palette.dust;
      this.settings.tailColors = palette.tail;
      this.settings.headColors = palette.head;
      this.settings.poleColors = palette.poles;
      this.wake();
    }

    setupEvents() {
      const container = this.container;

      this.onDown = event => {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        this.setHeld(true);
      };
      this.onUp = () => this.setHeld(false);
      this.onMove = event => {
        const rect = container.getBoundingClientRect();
        this.state.pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.state.pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      };
      this.onLeave = () => {
        this.state.pointerX = 0;
        this.state.pointerY = 0;
      };
      this.onMenu = event => {
        if (this.settings.interactive) event.preventDefault();
      };

      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(container);

      this.visibilityObserver = new IntersectionObserver(entries => {
        this.state.visible = entries.some(entry => entry.isIntersecting);
        if (this.state.visible) this.wake();
      });
      this.visibilityObserver.observe(container);

      container.addEventListener('pointerdown', this.onDown);
      container.addEventListener('pointermove', this.onMove);
      container.addEventListener('pointerleave', this.onLeave);
      container.addEventListener('contextmenu', this.onMenu);
      window.addEventListener('pointerup', this.onUp);
      window.addEventListener('pointercancel', this.onUp);
      window.addEventListener('blur', this.onUp);
    }

    destroy() {
      this.alive = false;
      cancelAnimationFrame(this.raf);
      if (this.resizeObserver) this.resizeObserver.disconnect();
      if (this.visibilityObserver) this.visibilityObserver.disconnect();

      this.container.removeEventListener('pointerdown', this.onDown);
      this.container.removeEventListener('pointermove', this.onMove);
      this.container.removeEventListener('pointerleave', this.onLeave);
      this.container.removeEventListener('contextmenu', this.onMenu);
      window.removeEventListener('pointerup', this.onUp);
      window.removeEventListener('pointercancel', this.onUp);
      window.removeEventListener('blur', this.onUp);

      this.disposables.forEach(item => {
        if (item && typeof item.dispose === 'function') item.dispose();
      });
      if (this.renderer) {
        this.renderer.dispose();
        if (this.renderer.domElement && this.renderer.domElement.parentNode) {
          this.renderer.domElement.remove();
        }
      }
    }
  }

  return Hyperspeed;
});
