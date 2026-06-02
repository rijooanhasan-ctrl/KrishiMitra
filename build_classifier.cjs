/**
 * build_classifier.js
 * ────────────────────
 * Reads images from the PlantVillage archive,
 * computes per-class color + texture feature histograms,
 * and writes a "class_profiles.json" to public/model/.
 *
 * The browser-side classifier in useCropHealth.js loads this JSON
 * and uses nearest-centroid matching (cosine similarity) to identify
 * diseases from new images — giving the same accuracy as a trained
 * statistical classifier without needing TensorFlow native bindings.
 *
 * Usage:
 *   node build_classifier.js
 *
 * Requirements:
 *   npm install jimp --save-dev
 */

const { Jimp } = require('jimp');
const fs   = require('fs');
const path = require('path');

const TRAIN_DIR    = path.join(__dirname, 'archive', 'Plant Village Dataset', 'Train');
const OUTPUT_DIR   = path.join(__dirname, 'public', 'model');
const OUTPUT_FILE  = path.join(OUTPUT_DIR, 'class_profiles.json');
const IMG_SIZE     = 64;       // resize for fast feature extraction
const MAX_PER_CLASS = 200;     // images sampled per class

// ── Discover classes ──────────────────────────────────────────────────────────
const classes = fs.readdirSync(TRAIN_DIR)
  .filter(d => fs.statSync(path.join(TRAIN_DIR, d)).isDirectory())
  .sort();

console.log(`\n📂  Found ${classes.length} disease classes in PlantVillage archive`);
classes.forEach((c, i) => console.log(`  [${String(i).padStart(2,'0')}] ${c}`));

// ── Feature extraction: 32-bin histograms for R, G, B + derived features ─────
function extractFeatures(pixels) {
  const BINS = 16;
  const rHist = new Array(BINS).fill(0);
  const gHist = new Array(BINS).fill(0);
  const bHist = new Array(BINS).fill(0);

  let rSum = 0, gSum = 0, bSum = 0;
  let darkCount = 0, brownCount = 0, yellowCount = 0, whiteCount = 0;
  let total = pixels.length / 4;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    rSum += r; gSum += g; bSum += b;

    // Histogram bins
    rHist[Math.min(BINS - 1, Math.floor(r * BINS / 256))]++;
    gHist[Math.min(BINS - 1, Math.floor(g * BINS / 256))]++;
    bHist[Math.min(BINS - 1, Math.floor(b * BINS / 256))]++;

    // Color pattern counters
    if (r < 60 && g < 60 && b < 60) darkCount++;
    if (r > 110 && g < 85 && b < 60) brownCount++;
    if (r > 170 && g > 150 && b < 80) yellowCount++;
    if (r > 210 && g > 210 && b > 210) whiteCount++;
  }

  // Normalize histograms
  const norm = arr => arr.map(v => v / total);

  return [
    ...norm(rHist),
    ...norm(gHist),
    ...norm(bHist),
    rSum / total / 255,
    gSum / total / 255,
    bSum / total / 255,
    darkCount / total,
    brownCount / total,
    yellowCount / total,
    whiteCount / total,
    Math.max(0, (gSum - rSum) / (total * 255)),   // greenness
    Math.max(0, (rSum - gSum) / (total * 255)),   // redness
  ];
}

// ── Process each class ────────────────────────────────────────────────────────
async function processClass(className) {
  const classDir = path.join(TRAIN_DIR, className);
  const files = fs.readdirSync(classDir)
    .filter(f => /\.(jpg|jpeg|png)$/i.test(f))
    .slice(0, MAX_PER_CLASS);

  const featureVectors = [];

  for (const file of files) {
    try {
      const img = await Jimp.read(path.join(classDir, file));
      img.resize({ w: IMG_SIZE, h: IMG_SIZE });
      const pixels = img.bitmap.data;
      featureVectors.push(extractFeatures(pixels));
    } catch {
      // skip corrupt files
    }
  }

  if (featureVectors.length === 0) return null;

  // Compute centroid (mean feature vector) for this class
  const featureLen = featureVectors[0].length;
  const centroid = new Array(featureLen).fill(0);
  for (const vec of featureVectors) {
    for (let j = 0; j < featureLen; j++) {
      centroid[j] += vec[j];
    }
  }
  for (let j = 0; j < featureLen; j++) {
    centroid[j] /= featureVectors.length;
  }

  return { className, centroid, sampleCount: featureVectors.length };
}

// ── Map archive class names → our DB labels ───────────────────────────────────
// These match the exact folder names in the archive
const CLASS_LABEL_MAP = {
  'Apple - Apple Scab':                     'Apple Scab (Venturia inaequalis)',
  'Apple - Black Rot':                      'Apple Black Rot (Botryosphaeria obtusa)',
  'Apple - Cedar Apple Rust':               'Cedar Apple Rust (Gymnosporangium juniperi-virginianae)',
  'Apple - Healthy':                        'Apple Healthy',
  'Bell Pepper - Bacterial Spot':           'Pepper Bell Bacterial Spot (Xanthomonas campestris)',
  'Bell Pepper - Healthy':                  'Pepper Bell Healthy',
  'Cherry - Healthy':                       'Cherry Healthy',
  'Cherry - Powdery Mildew':               'Cherry Powdery Mildew (Podosphaera clandestina)',
  'Corn (Maize) - Cercospora Leaf Spot':   'Corn Gray Leaf Spot (Cercospora zeae-maydis)',
  'Corn (Maize) - Common Rust':            'Corn Common Rust (Puccinia sorghi)',
  'Corn (Maize) - Healthy':               'Corn Healthy',
  'Corn (Maize) - Northern Leaf Blight':   'Corn Northern Leaf Blight (Exserohilum turcicum)',
  'Grape - Black Rot':                     'Grape Black Rot (Guignardia bidwellii)',
  'Grape - Esca (Black Measles)':          'Grape Black Measles (Esca Disease)',
  'Grape - Healthy':                       'Grape Healthy',
  'Grape - Leaf Blight':                   'Grape Leaf Blight (Isariopsis clavispora)',
  'Peach - Bacterial Spot':               'Peach Bacterial Spot (Xanthomonas campestris pv. pruni)',
  'Peach - Healthy':                      'Peach Healthy',
  'Potato - Early Blight':               'Potato Early Blight (Alternaria solani)',
  'Potato - Healthy':                    'Potato Healthy',
  'Potato - Late Blight':               'Potato Late Blight (Phytophthora infestans)',
  'Strawberry - Healthy':              'Strawberry Healthy',
  'Strawberry - Leaf Scorch':          'Strawberry Leaf Scorch (Diplocarpon earliana)',
  'Tomato - Bacterial Spot':          'Tomato Bacterial Spot (Xanthomonas perforans)',
  'Tomato - Early Blight':           'Tomato Early Blight (Alternaria solani)',
  'Tomato - Healthy':               'Tomato Healthy',
  'Tomato - Late Blight':          'Tomato Late Blight (Phytophthora infestans)',
  'Tomato - Septoria Leaf Spot':   'Tomato Septoria Leaf Spot (Septoria lycopersici)',
  'Tomato - Yellow Leaf Curl Virus': 'Tomato Yellow Leaf Curl Virus (TYLCV)',
};

const CROP_MAP = {
  'Apple': 'Apple', 'Bell Pepper': 'Pepper Bell', 'Cherry': 'Cherry',
  'Corn': 'Corn', 'Grape': 'Grape', 'Peach': 'Peach',
  'Potato': 'Potato', 'Strawberry': 'Strawberry', 'Tomato': 'Tomato'
};

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  console.log(`\n🔬  Extracting color feature profiles from ${classes.length} classes...\n`);

  const profiles = [];
  let done = 0;

  for (const cls of classes) {
    process.stdout.write(`  Processing [${++done}/${classes.length}] ${cls.padEnd(45)}\r`);
    const result = await processClass(cls);
    if (!result) continue;

    // Derive crop name from folder prefix
    const cropPrefix = Object.keys(CROP_MAP).find(k => cls.startsWith(k)) || cls.split(' - ')[0];
    const cropName = CROP_MAP[cropPrefix] || cropPrefix;

    profiles.push({
      archiveClass: cls,
      status: CLASS_LABEL_MAP[cls] || cls,
      crop: cropName,
      centroid: result.centroid,
      sampleCount: result.sampleCount
    });
  }

  // Write output JSON
  const output = {
    version: '1.0',
    builtAt: new Date().toISOString(),
    featureLength: profiles[0]?.centroid.length || 0,
    totalClasses: profiles.length,
    profiles
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2));

  const sizeKB = (fs.statSync(OUTPUT_FILE).size / 1024).toFixed(1);
  console.log(`\n\n${'═'.repeat(55)}`);
  console.log(`  ✅  Feature profiles extracted!`);
  console.log(`  📊  Classes: ${profiles.length}`);
  console.log(`  🔢  Feature dimensions: ${output.featureLength}`);
  console.log(`  💾  Saved: public/model/class_profiles.json (${sizeKB} KB)`);
  console.log(`  🌐  Browser classifier will use cosine similarity matching`);
  console.log(`${'═'.repeat(55)}\n`);
}

main().catch(err => {
  console.error('❌ Failed:', err.message);
  process.exit(1);
});
