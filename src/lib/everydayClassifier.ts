/**
 * Second reader for everyday problems: people describe the same trouble in ways no word list foresees ("the window
 * grille was cut and the laptop is gone" is a burglary). A small linear text model, trained on example questions
 * (scripts/data/everyday_training.json) by scripts/build_everyday_classifier.mjs; no network and no AI model.
 * It only picks WHICH written answer fits; it never writes any text.
 */
import model from '../data/everyday_model.json';
import { BUCKETS, vectorize } from './everydayFeatures';

interface Loaded { classes: string[]; idf: Float32Array; weights: Int8Array; scale: number; bias: number[] }
let loaded: Loaded | null = null;

function bytes(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function load(): Loaded {
  if (!loaded) {
    if (model.buckets !== BUCKETS) throw new Error('everyday_model.json was built with other features: run scripts/build_everyday_classifier.mjs');
    loaded = {
      classes: model.classes,
      idf: new Float32Array(bytes(model.idf).buffer),
      weights: new Int8Array(bytes(model.weights).buffer),
      scale: model.scale,
      bias: model.bias,
    };
  }
  return loaded;
}

/** The likeliest class and its probability. 'none' is a class of its own: a question none of the answers fits. */
export function classifyEveryday(text: string): { target: string; p: number } {
  const m = load();
  const C = m.classes.length;
  const s = Float64Array.from(m.bias);
  for (const [k, v] of vectorize(text, m.idf)) for (let c = 0; c < C; c++) s[c] += m.weights[k * C + c] * m.scale * v;
  let best = 0;
  for (let c = 1; c < C; c++) if (s[c] > s[best]) best = c;
  let z = 0;
  for (let c = 0; c < C; c++) z += Math.exp(s[c] - s[best]);
  return { target: m.classes[best], p: 1 / z };
}
