/**
 * train_model.js
 * ──────────────
 * Trains a MobileNetV2 transfer-learning classifier on the local
 * PlantVillage archive using TensorFlow.js for Node.js, then
 * saves the model to public/model/ for browser inference.
 *
 * Usage:
 *   node train_model.js
 *
 * Requirements (already installed via npm):
 *   @tensorflow/tfjs-node   – TF.js with native C++ bindings
 *   sharp                   – Fast image resize/decode
 */

const tf    = require('@tensorflow/tfjs-node');
const sharp = require('sharp');
const fs    = require('fs');
const path  = require('path');

// ── Config ────────────────────────────────────────────────────────────────────
const TRAIN_DIR  = path.join(__dirname, 'archive', 'Plant Village Dataset', 'Train');
const VAL_DIR    = path.join(__dirname, 'archive', 'Plant Village Dataset', 'Val');
const OUTPUT_DIR = path.join(__dirname, 'public', 'model');
const IMG_SIZE   = 224;
const BATCH_SIZE = 16;
const EPOCHS     = 6;
const MAX_PER_CLASS = 300;   // cap per class to keep training fast (~1-2 hrs on CPU)

// ── Discover classes ──────────────────────────────────────────────────────────
const classes = fs.readdirSync(TRAIN_DIR)
  .filter(d => fs.statSync(path.join(TRAIN_DIR, d)).isDirectory())
  .sort();

const NUM_CLASSES = classes.length;
const classToIdx  = Object.fromEntries(classes.map((c, i) => [c, i]));
const idxToClass  = Object.fromEntries(classes.map((c, i) => [i, c]));

console.log(`\n📂  Found ${NUM_CLASSES} disease classes across PlantVillage dataset`);
classes.forEach((c, i) => console.log(`  [${String(i).padStart(2,'0')}] ${c}`));

// ── Image → Tensor ────────────────────────────────────────────────────────────
async function imageToTensor(filePath) {
  try {
    const raw = await sharp(filePath)
      .resize(IMG_SIZE, IMG_SIZE)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { data, info } = raw;
    const float32 = new Float32Array(IMG_SIZE * IMG_SIZE * 3);
    for (let i = 0; i < float32.length; i++) {
      // MobileNetV2 preprocess: [0,255] → [-1, 1]
      float32[i] = (data[i] / 127.5) - 1.0;
    }
    return tf.tensor3d(float32, [IMG_SIZE, IMG_SIZE, 3]);
  } catch {
    return null;
  }
}

// ── Load dataset from a directory ────────────────────────────────────────────
async function loadDataset(dir, maxPerClass = MAX_PER_CLASS) {
  const xs = [], ys = [];
  let total = 0;

  for (const cls of classes) {
    const clsDir = path.join(dir, cls);
    if (!fs.existsSync(clsDir)) continue;

    let files = fs.readdirSync(clsDir)
      .filter(f => /\.(jpg|jpeg|png)$/i.test(f))
      .slice(0, maxPerClass);

    let loaded = 0;
    for (const file of files) {
      const t = await imageToTensor(path.join(clsDir, file));
      if (!t) continue;
      xs.push(t);
      ys.push(classToIdx[cls]);
      loaded++;
    }
    total += loaded;
    process.stdout.write(`\r  Loaded: ${total} images (${cls.slice(0,35).padEnd(35)})  `);
  }
  console.log(`\n  ✓ Dataset ready: ${total} images`);

  const xStack = tf.stack(xs);
  xs.forEach(t => t.dispose());

  const yOneHot = tf.oneHot(tf.tensor1d(ys, 'int32'), NUM_CLASSES);
  return { x: xStack, y: yOneHot };
}

// ── Build model using MobileNetV2 feature extractor ───────────────────────────
async function buildModel() {
  // Load MobileNetV2 from tfhub as a SavedModel feature extractor
  // We'll build a custom sequential on top
  const base = await tf.loadLayersModel(
    'https://storage.googleapis.com/tfjs-models/tfjs/mobilenet_v2_1.0_224/model.json'
  );

  console.log('\n  ✓ MobileNetV2 base model loaded (pre-trained on ImageNet)');

  // Freeze the base model
  for (const layer of base.layers) {
    layer.trainable = false;
  }

  // Get the last spatial layer output (before the logits)
  const featureLayer = base.getLayer('global_average_pooling2d_1');
  const featureOutput = featureLayer ? featureLayer.output : base.outputs[0];

  // Build classification head
  let x = featureOutput;

  if (featureLayer) {
    // Base already has GAP — just add dense layers
    x = tf.layers.dense({ units: 256, activation: 'relu', name: 'custom_dense1' }).apply(x);
    x = tf.layers.dropout({ rate: 0.4, name: 'custom_dropout' }).apply(x);
    x = tf.layers.dense({ units: NUM_CLASSES, activation: 'softmax', name: 'custom_output' }).apply(x);
    return tf.model({ inputs: base.inputs, outputs: x });
  } else {
    // Attach pooling + head
    x = tf.layers.globalAveragePooling2d({ name: 'custom_gap' }).apply(x);
    x = tf.layers.dense({ units: 256, activation: 'relu', name: 'custom_dense1' }).apply(x);
    x = tf.layers.dropout({ rate: 0.4, name: 'custom_dropout' }).apply(x);
    x = tf.layers.dense({ units: NUM_CLASSES, activation: 'softmax', name: 'custom_output' }).apply(x);
    return tf.model({ inputs: base.inputs, outputs: x });
  }
}

// ── Train ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n⏳  Loading training images...');
  const trainData = await loadDataset(TRAIN_DIR, MAX_PER_CLASS);

  const valDir = fs.existsSync(VAL_DIR) ? VAL_DIR : TRAIN_DIR;
  console.log('\n⏳  Loading validation images...');
  const valData = await loadDataset(valDir, 80);

  console.log('\n🏗️   Building model...');
  const model = await buildModel();

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy']
  });

  model.summary();

  console.log(`\n🚀  Training for ${EPOCHS} epochs (batch=${BATCH_SIZE})...\n`);
  await model.fit(trainData.x, trainData.y, {
    epochs: EPOCHS,
    batchSize: BATCH_SIZE,
    validationData: [valData.x, valData.y],
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        console.log(
          `  Epoch ${epoch + 1}/${EPOCHS}` +
          `  loss=${logs.loss.toFixed(4)}  acc=${(logs.acc * 100).toFixed(1)}%` +
          `  val_loss=${logs.val_loss.toFixed(4)}  val_acc=${(logs.val_acc * 100).toFixed(1)}%`
        );
      }
    }
  });

  // ── Save model ────────────────────────────────────────────────────────────
  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const modelPath = 'file://' + OUTPUT_DIR.replace(/\\/g, '/');
  await model.save(modelPath);
  console.log(`\n✓  Model saved to ${OUTPUT_DIR}/`);

  // ── Save class map for JS ─────────────────────────────────────────────────
  const classMapPath = path.join(OUTPUT_DIR, 'class_map.json');
  fs.writeFileSync(classMapPath, JSON.stringify(idxToClass, null, 2));
  console.log(`✓  class_map.json saved (${NUM_CLASSES} classes)`);

  // ── Cleanup tensors ────────────────────────────────────────────────────────
  trainData.x.dispose(); trainData.y.dispose();
  valData.x.dispose();   valData.y.dispose();

  console.log(`\n${'═'.repeat(55)}`);
  console.log(`  ✅  Training Complete!`);
  console.log(`  📁  Model ready at: public/model/model.json`);
  console.log(`  🌐  Load in browser: tf.loadLayersModel('/model/model.json')`);
  console.log(`${'═'.repeat(55)}\n`);
}

main().catch(err => {
  console.error('\n❌ Training failed:', err.message);
  process.exit(1);
});
