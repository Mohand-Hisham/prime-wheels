import {
  REFERENCE,
  layerNames,
  type Layer,
  type LayerSlot,
  type Recipe,
} from "@/lib/configurator/renders";

const VERTEX = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// CURVE and TOE describe the film curve the renders were saved with (scripts/renders/env.py).
const FRAGMENT = `#version 300 es
precision highp float;
const float CURVE = 1.3;
const float TOE = 0.42;
in vec2 uv;
out vec4 color;
uniform vec4 view;
${layerNames.map((n) => `uniform sampler2D t_${n}; uniform vec4 box_${n}; uniform vec4 map_${n}; uniform bool has_${n}; uniform float grey_${n};`).join("\n")}
uniform vec3 paint, caliper, leather, trim;
uniform float blend;
uniform int roof;

vec3 decode(vec3 s) {
  vec3 y = mix(s / 12.92, pow((s + 0.055) / 1.055, vec3(2.4)), step(0.04045, s));
  y = min(y, 0.998);
  return pow(TOE * y / (1.0 - y), vec3(1.0 / CURVE));
}
vec3 encode(vec3 x) {
  vec3 c = pow(max(x, 0.0), vec3(CURVE));
  vec3 y = c / (c + TOE);
  return mix(y * 12.92, 1.055 * pow(max(y, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, y));
}
bool outside(vec2 p, vec4 box) {
  return p.x < box.x || p.y < box.y || p.x > box.z || p.y > box.w;
}
vec3 fetch(sampler2D t, vec4 box, vec4 map, vec2 p) {
  vec2 texel = 0.5 / vec2(textureSize(t, 0));
  vec2 lo = box.xy * map.xy + map.zw + texel;
  vec2 hi = box.zw * map.xy + map.zw - texel;
  return texture(t, clamp(p * map.xy + map.zw, lo, hi)).rgb;
}
${layerNames
  .map(
    (n) => `vec3 ${n}At(vec2 p, vec3 otherwise) {
  if (!has_${n} || outside(p, box_${n})) return otherwise;
  return decode(fetch(t_${n}, box_${n}, map_${n}, p));
}`,
  )
  .join("\n")}

// The light a pale part adds over a black one. Very small shares are image compression noise,
// which would show up as coloured specks on bright metal, so they fade to nothing.
vec3 added(vec3 pale, vec3 dark, float low, float high) {
  vec3 d = max(pale - dark, 0.0);
  float share = dot(d, vec3(1.0)) / (dot(dark, vec3(1.0)) + 0.02);
  return d * smoothstep(low, high, share);
}

// What a real camera adds: slightly darker corners and a fine grain, strongest in the mid tones.
float hash(vec2 c) {
  vec3 q = fract(vec3(c.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec3 camera(vec3 c, vec2 p) {
  vec2 d = (p - 0.5) * vec2(1.0, 0.75);
  c *= 1.0 - 0.45 * dot(d, d);
  vec2 cell = floor(p * vec2(1600.0, 900.0));
  float grain = hash(cell) + hash(cell + 71.7) - 1.0;
  float light = dot(c, vec3(0.3, 0.6, 0.1));
  // Cameras hold back very strong colours, so a red car in the sun keeps its shape.
  float strong = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = mix(c, vec3(light), 0.24 * strong * strong);
  return c + grain * 0.034 * sqrt(max(light * (1.0 - light), 0.0));
}

void main() {
  vec2 p = view.xy + uv * view.zw;
  vec3 base = baseAt(p, vec3(0.0));
  vec3 mask = has_mask ? fetch(t_mask, box_mask, map_mask, p) : vec3(0.0);

  vec3 under = paintBaseAt(p, base);
  // Paint only ever adds light. Compression can say otherwise in the middle of a glint.
  vec3 a = max(paintAt(p, under) - under, 0.0) / grey_paint;
  vec3 b = has_paint2 ? max(paint2At(p, under) - under, 0.0) / grey_paint2 : a;
  vec3 car = under + paint * mix(a, b, blend);

  if (roof == 1) car = mix(car, base, mask.g);
  if (roof >= 2) car = mix(car, roofAt(p, base), mask.g);
  // Dark glass hides the seats. Inside the car there is none, so the leather shows.
  if (has_privacy) car = mix(car, privacyAt(p, car), mask.b);
  else car += leather * added(leatherAt(p, base), base, 0.03, 0.12) / grey_leather;
  car += trim * added(trimAt(p, base), base, 0.03, 0.12) / grey_trim;

  if (mask.r > 0.0) {
    vec3 still = caliperBaseAt(p, base);
    vec3 wheel = wheelAt(p, car);
    wheel += caliper * added(caliperAt(p, still), still, 0.12, 0.45) / grey_caliper;
    car = mix(car, wheel, mask.r);
  }
  color = vec4(camera(encode(car), p), 1.0);
}`;

/** Part of the picture to draw, as fractions. */
export type Crop = [x: number, y: number, width: number, height: number];
const WHOLE: Crop = [0, 0, 1, 1];

/** Keeps memory in check on phones: one full-size layer takes about 6 MB on the graphics card. */
const MAX_TEXTURES = 28;

class Compositor {
  private canvas = document.createElement("canvas");
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private uniforms = new Map<string, WebGLUniformLocation | null>();
  private textures = new Map<string, WebGLTexture>();
  private pending = new Map<string, Promise<void>>();
  private blank: WebGLTexture;

  constructor() {
    const gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) throw new Error("WebGL 2 is not available");
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) ?? "Shader error");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? "Link error");
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    this.program = program;
    this.blank = this.upload(new ImageData(1, 1));
  }

  private upload(source: ImageBitmap | ImageData) {
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    return texture;
  }

  private load(url: string) {
    if (this.textures.has(url)) return Promise.resolve();
    let job = this.pending.get(url);
    if (!job) {
      job = (async () => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        const bitmap = await createImageBitmap(await response.blob(), {
          colorSpaceConversion: "none",
          premultiplyAlpha: "none",
        });
        this.textures.set(url, this.upload(bitmap));
        bitmap.close();
      })().finally(() => this.pending.delete(url));
      this.pending.set(url, job);
    }
    return job;
  }

  private at(name: string) {
    if (!this.uniforms.has(name))
      this.uniforms.set(name, this.gl.getUniformLocation(this.program, name));
    return this.uniforms.get(name)!;
  }

  private evict(inUse: Set<string>) {
    for (const [url, texture] of this.textures) {
      if (this.textures.size <= MAX_TEXTURES) return;
      if (inUse.has(url)) continue;
      this.gl.deleteTexture(texture);
      this.textures.delete(url);
    }
  }

  async prepare(recipe: Recipe) {
    await Promise.all(Object.values(recipe.layers).map((l) => this.load(l.url)));
  }

  /** Draws straight away if every layer is loaded. Returns false if one is still missing. */
  drawNow(recipe: Recipe, target: HTMLCanvasElement, crop: Crop = WHOLE) {
    const { gl } = this;
    const layers = Object.entries(recipe.layers) as [LayerSlot, Layer][];
    const inUse = new Set(layers.map(([, l]) => l.url));
    if (gl.isContextLost() || [...inUse].some((url) => !this.textures.has(url))) return false;

    const { width, height } = target;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    layerNames.forEach((slot, unit) => {
      const layer = recipe.layers[slot];
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.uniform1i(this.at(`t_${slot}`), unit);
      gl.uniform1i(this.at(`has_${slot}`), layer ? 1 : 0);
      gl.uniform1f(this.at(`grey_${slot}`), layer?.grey ?? REFERENCE);
      if (!layer) return void gl.bindTexture(gl.TEXTURE_2D, this.blank);
      const texture = this.textures.get(layer.url)!;
      // Move it to the end of the queue, so the least recently used layer goes first.
      this.textures.delete(layer.url);
      this.textures.set(layer.url, texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform4f(this.at(`box_${slot}`), ...layer.box);
      gl.uniform4f(this.at(`map_${slot}`), ...layer.map);
    });
    gl.uniform4f(this.at("view"), ...crop);
    gl.uniform3f(this.at("paint"), ...recipe.paint);
    gl.uniform3f(this.at("caliper"), ...recipe.caliper);
    gl.uniform3f(this.at("leather"), ...recipe.leather);
    gl.uniform3f(this.at("trim"), ...recipe.trim);
    gl.uniform1f(this.at("blend"), recipe.blend);
    gl.uniform1i(this.at("roof"), { body: 0, black: 1, carbon: 2, white: 2 }[recipe.roof]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Copying in the same task is safe: the drawing buffer is still intact.
    target.getContext("2d")!.drawImage(this.canvas, 0, 0);
    this.evict(inUse);
    return true;
  }

  async draw(recipe: Recipe, target: HTMLCanvasElement, crop?: Crop) {
    await this.prepare(recipe);
    if (this.drawNow(recipe, target, crop)) return;
    await this.prepare(recipe);
    if (!this.drawNow(recipe, target, crop)) throw new Error("Could not draw the picture");
  }

  get lost() {
    return this.gl.isContextLost();
  }
}

let shared: Compositor | null | undefined;

/** One graphics context draws every picture on the page. Null when the browser has no WebGL 2. */
export function getCompositor() {
  if (shared?.lost) shared = undefined;
  if (shared === undefined) {
    try {
      shared = new Compositor();
    } catch (error) {
      console.warn("Live pictures are off:", error);
      shared = null;
    }
  }
  return shared;
}
