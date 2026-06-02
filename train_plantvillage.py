"""
train_plantvillage.py
─────────────────────
Trains a MobileNetV2 classifier on the local PlantVillage archive,
then exports it as a TensorFlow.js model to public/model/.

Usage:
    python train_plantvillage.py

Requirements:
    pip install tensorflow tensorflowjs pillow
"""

import os
import sys
import json
import shutil
import numpy as np

# ── Silence TF logs ──────────────────────────────────────────────────────────
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

try:
    import tensorflow as tf
    from tensorflow.keras import layers, Model
    from tensorflow.keras.applications import MobileNetV2
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    print(f"✓ TensorFlow {tf.__version__} loaded")
except ImportError:
    print("ERROR: TensorFlow not found. Run: pip install tensorflow")
    sys.exit(1)

try:
    import tensorflowjs as tfjs
    print(f"✓ TensorFlow.js converter loaded")
except ImportError:
    print("ERROR: tensorflowjs not found. Run: pip install tensorflowjs")
    sys.exit(1)

# ── Config ────────────────────────────────────────────────────────────────────
TRAIN_DIR   = r"archive\Plant Village Dataset\Train"
VAL_DIR     = r"archive\Plant Village Dataset\Val"
OUTPUT_DIR  = r"public\model"
IMG_SIZE    = (224, 224)
BATCH_SIZE  = 32
EPOCHS      = 8        # 8 epochs is fast enough on CPU yet gives good accuracy

# ── Validate paths ────────────────────────────────────────────────────────────
if not os.path.isdir(TRAIN_DIR):
    print(f"ERROR: Training directory not found: {TRAIN_DIR}")
    sys.exit(1)

classes = sorted(os.listdir(TRAIN_DIR))
NUM_CLASSES = len(classes)
print(f"\n📂 Found {NUM_CLASSES} disease classes:\n" + "\n".join(f"  [{i:02d}] {c}" for i, c in enumerate(classes)))

# ── Data Generators ───────────────────────────────────────────────────────────
print("\n⏳ Building data pipeline...")

train_datagen = ImageDataGenerator(
    preprocessing_function=tf.keras.applications.mobilenet_v2.preprocess_input,
    rotation_range=30,
    width_shift_range=0.1,
    height_shift_range=0.1,
    horizontal_flip=True,
    zoom_range=0.15
)

val_datagen = ImageDataGenerator(
    preprocessing_function=tf.keras.applications.mobilenet_v2.preprocess_input
)

train_gen = train_datagen.flow_from_directory(
    TRAIN_DIR,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    shuffle=True
)

val_dir_to_use = VAL_DIR if os.path.isdir(VAL_DIR) else TRAIN_DIR
val_gen = val_datagen.flow_from_directory(
    val_dir_to_use,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    shuffle=False
)

# ── Class index map → save for JS ─────────────────────────────────────────────
class_indices = train_gen.class_indices   # {"Apple - Apple Scab": 0, ...}
idx_to_class  = {v: k for k, v in class_indices.items()}

# ── Build MobileNetV2 with Transfer Learning ───────────────────────────────────
print("\n🏗️  Building MobileNetV2 transfer learning model...")

base_model = MobileNetV2(
    input_shape=(224, 224, 3),
    include_top=False,
    weights='imagenet'   # Pre-trained ImageNet weights
)

# Freeze base model layers — only train the custom head
base_model.trainable = False

inputs  = tf.keras.Input(shape=(224, 224, 3))
x       = base_model(inputs, training=False)
x       = layers.GlobalAveragePooling2D()(x)
x       = layers.Dense(256, activation='relu')(x)
x       = layers.Dropout(0.4)(x)
outputs = layers.Dense(NUM_CLASSES, activation='softmax')(x)

model = Model(inputs, outputs)
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

model.summary()

# ── Train ─────────────────────────────────────────────────────────────────────
print(f"\n🚀 Training for {EPOCHS} epochs (frozen base + custom head)...\n")

callbacks = [
    tf.keras.callbacks.EarlyStopping(
        monitor='val_accuracy',
        patience=3,
        restore_best_weights=True,
        verbose=1
    ),
    tf.keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=2,
        verbose=1
    )
]

history = model.fit(
    train_gen,
    validation_data=val_gen,
    epochs=EPOCHS,
    callbacks=callbacks,
    verbose=1
)

# ── Fine-tune: unfreeze top 50 base layers ───────────────────────────────────
print("\n🔧 Fine-tuning: unfreezing top 50 base layers...")
base_model.trainable = True
for layer in base_model.layers[:-50]:
    layer.trainable = False

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

history_ft = model.fit(
    train_gen,
    validation_data=val_gen,
    epochs=4,
    callbacks=callbacks,
    verbose=1
)

# ── Export to TF.js format ───────────────────────────────────────────────────
print(f"\n💾 Exporting model to TF.js format → {OUTPUT_DIR}")
os.makedirs(OUTPUT_DIR, exist_ok=True)
tfjs.converters.save_keras_model(model, OUTPUT_DIR)

# ── Save class map as JSON for JS to read ────────────────────────────────────
class_map_path = os.path.join(OUTPUT_DIR, "class_map.json")
with open(class_map_path, "w") as f:
    json.dump(idx_to_class, f, indent=2)

print(f"✓ class_map.json saved ({NUM_CLASSES} classes)")

# ── Summary ───────────────────────────────────────────────────────────────────
final_val_acc = max(history.history.get('val_accuracy', [0]) +
                    history_ft.history.get('val_accuracy', [0]))
print(f"\n{'═'*55}")
print(f"  ✅  Training Complete!")
print(f"  🎯  Best Validation Accuracy: {final_val_acc*100:.1f}%")
print(f"  📁  Model saved to: {OUTPUT_DIR}/")
print(f"  🗂️   Files: model.json + class_map.json + shard files")
print(f"  🌐  Ready to load in browser via TensorFlow.js CDN!")
print(f"{'═'*55}\n")
