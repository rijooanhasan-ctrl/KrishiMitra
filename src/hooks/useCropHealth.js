import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

// ─── Comprehensive PlantVillage Disease Database (38 classes / 14 crops) ─────
const PLANTVILLAGE_DB = [
  // Apple
  { id: 0,  crop: 'Apple',       organ: 'leaf',   status: 'Apple Scab (Venturia inaequalis)',                   reason: 'Fungal infection caused by Venturia inaequalis. Thrives in cool, wet spring weather, producing olive-green to dark lesions on leaves and fruit surface.',  treatment: '1. Rake and compost fallen leaves to eliminate overwintering spores.\n2. Apply sulfur-based organic fungicides during bud break stage.\n3. Prune canopy to maximize airflow and rapid leaf drying.' },
  { id: 1,  crop: 'Apple',       organ: 'fruit',  status: 'Apple Black Rot (Botryosphaeria obtusa)',           reason: 'Fungal pathogen causing frogeye leaf spots, bark cankers, and black fruit rot. Overwinters in dead wood and mummified fruit.',  treatment: '1. Prune and destroy dead branches and mummified fruits.\n2. Apply copper fungicides at early bloom through petal fall.\n3. Control insect damage that creates fungal entry wounds.' },
  { id: 2,  crop: 'Apple',       organ: 'leaf',   status: 'Cedar Apple Rust (Gymnosporangium juniperi-virginianae)', reason: 'Host-alternating rust fungus. Requires nearby juniper trees to complete its life cycle. Produces bright orange spots on leaves.', treatment: '1. Remove nearby wild cedar or red juniper trees within 500m.\n2. Spray copper-based fungicide at pink-bud stage.\n3. Plant rust-resistant apple cultivars (Freedom, Liberty).' },
  { id: 3,  crop: 'Apple',       organ: 'leaf',   status: 'Apple Healthy',                                     reason: 'Healthy apple foliage showing high chlorophyll index, strong stomatal structure, and optimal moisture absorption.',  treatment: '1. Maintain organic compost layering at tree base.\n2. Monitor twice weekly for early aphid or mite activity.\n3. Clean pruning tools with isopropyl alcohol between trees.' },
  // Blueberry
  { id: 4,  crop: 'Blueberry',   organ: 'leaf',   status: 'Blueberry Healthy',                                 reason: 'Vibrant healthy blueberry foliage. Optimum soil acidity (pH 4.5–5.2) supports robust iron and nutrient uptake.',  treatment: '1. Mulch with pine needles or sawdust to maintain acidic soil.\n2. Monitor drip irrigation schedules every week.\n3. Prune older canes to promote new fruiting twigs.' },
  // Cherry
  { id: 5,  crop: 'Cherry',      organ: 'leaf',   status: 'Cherry Powdery Mildew (Podosphaera clandestina)',   reason: 'Fungal infection coating leaves in a white powdery growth. Thrives in high humidity, warm days, and cool nights.',  treatment: '1. Apply potassium bicarbonate or organic neem oil spray.\n2. Avoid overhead sprinkler irrigation to keep leaves dry.\n3. Prune dense branches to enhance sunlight penetration.' },
  { id: 6,  crop: 'Cherry',      organ: 'leaf',   status: 'Cherry Healthy',                                    reason: 'Lush green cherry foliage showing excellent transpiration balance and zero pathogen activity detected.',  treatment: '1. Maintain deep watering during dry summer spells.\n2. Apply organic mulch layer to conserve soil moisture.\n3. Scout for early cherry fruit fly activity on traps.' },
  // Corn / Maize
  { id: 7,  crop: 'Corn',        organ: 'leaf',   status: 'Corn Gray Leaf Spot (Cercospora zeae-maydis)',      reason: 'Fungal infection forming rectangular, grey lesions parallel to leaf veins. Favored by warm, humid weather and minimal tillage.',  treatment: '1. Incorporate crop rotation with soybean to break residue spore cycle.\n2. Apply triazole or strobilurin fungicides under high disease pressure.\n3. Till crop debris into soil to accelerate decomposition.' },
  { id: 8,  crop: 'Corn',        organ: 'leaf',   status: 'Corn Common Rust (Puccinia sorghi)',                reason: 'Fungal pathogen causing powdery, cinnamon-brown pustules on both upper and lower leaf surfaces. Spreads via wind-borne spores.',  treatment: '1. Switch to certified rust-resistant corn seed cultivars.\n2. Apply systemic fungicides early if pustules appear on lower leaves.\n3. Ensure adequate potassium levels in soil for structural resistance.' },
  { id: 9,  crop: 'Corn',        organ: 'leaf',   status: 'Corn Northern Leaf Blight (Exserohilum turcicum)',  reason: 'Fungal pathogen causing long, cigar-shaped, grayish-green lesions. Promoted by moderate temperatures and prolonged dew periods.',  treatment: '1. Practice 2-year crop rotation with non-cereal crops.\n2. Bury crop residue with deep tillage in autumn.\n3. Use resistant hybrids in the next season planting.' },
  { id: 10, crop: 'Corn',        organ: 'leaf',   status: 'Corn Healthy',                                      reason: 'Robust corn leaf showing rich nitrogen accumulation, firm cell walls, and active photosynthetic gas exchange.',  treatment: '1. Apply side-dress nitrogen fertilizer during rapid growth phase.\n2. Maintain consistent deep irrigation during silking.\n3. Scout for corn borer larvae and earworm activity.' },
  // Grape
  { id: 11, crop: 'Grape',       organ: 'fruit',  status: 'Grape Black Rot (Guignardia bidwellii)',             reason: 'Severe fungal pathogen causing circular brown leaf spots and mummifying berries into shriveled black grapes. Thrives in warm rain.',  treatment: '1. Destroy all mummified berries and infected canes during dormancy.\n2. Spray copper or mancozeb fungicide at pre-bloom stage.\n3. Keep vines off ground with clean trellis training systems.' },
  { id: 12, crop: 'Grape',       organ: 'leaf',   status: 'Grape Black Measles (Esca Disease)',                reason: 'Complex wood-decay disease caused by multiple fungi. Leads to tiger-stripe leaf scorch patterns and dark skin spots on grapes.',  treatment: '1. Avoid making large pruning cuts during wet winter conditions.\n2. Seal pruning wounds with protective organic wound paste.\n3. Remove and burn heavily infected declining vines completely.' },
  { id: 13, crop: 'Grape',       organ: 'leaf',   status: 'Grape Leaf Blight (Isariopsis clavispora)',          reason: 'Fungal infection forming irregular dark brown necrotic lesions on mature leaves. Leads to premature defoliation.',  treatment: '1. Rake and destroy fallen leaves to clear overwintering spores.\n2. Apply organic sulfur sprays after spring rainfall events.\n3. Thin grape canopy to improve sun exposure and wind drying.' },
  { id: 14, crop: 'Grape',       organ: 'leaf',   status: 'Grape Healthy',                                     reason: 'Thriving grape foliage showing optimal phosphorus intake and strong, disease-resistant leaf cuticles.',  treatment: '1. Conduct annual soil testing for potassium and pH levels.\n2. Maintain standard cordon pruning routines post-harvest.\n3. Scout for Japanese beetle or leafhoppers on traps.' },
  // Orange
  { id: 15, crop: 'Orange',      organ: 'fruit',  status: 'Orange Citrus Greening (Huanglongbing)',             reason: 'Bacterial disease caused by Candidatus Liberibacter asiaticus, transmitted by the Asian Citrus Psylla insect. Blocks phloem nutrient flow.',  treatment: '1. Control psylla vectors using neem oil or systemic insecticides.\n2. Apply foliar nutritional sprays (zinc, manganese) to support weak trees.\n3. Immediately remove and destroy confirmed infected trees.' },
  // Peach
  { id: 16, crop: 'Peach',       organ: 'leaf',   status: 'Peach Bacterial Spot (Xanthomonas campestris pv. pruni)', reason: 'Bacterial infection causing shot-hole leaf spots, cankers, and fruit cracks. Spreads rapidly in warm, rainy, windy conditions.', treatment: '1. Spray copper bactericide during dormant and bud-swell stages.\n2. Avoid excess nitrogen fertilizer which creates succulent growth.\n3. Use resistant peach varieties like Redhaven or Contender.' },
  { id: 17, crop: 'Peach',       organ: 'leaf',   status: 'Peach Healthy',                                     reason: 'Healthy peach leaves showing sleek surface wax, excellent iron absorption, and zero bacterial spots detected.',  treatment: '1. Prune trees to open center system for maximum airflow.\n2. Thin fruit loads in spring to boost tree vigor and fruit size.\n3. Monitor for peach tree borer entry holes near the crown.' },
  // Pepper Bell
  { id: 18, crop: 'Pepper Bell', organ: 'leaf',   status: 'Pepper Bell Bacterial Spot (Xanthomonas campestris)', reason: 'Bacterial pathogen creating small, water-soaked leaf spots. Leads to severe defoliation and directly exposes fruits to sunscald damage.', treatment: '1. Spray copper-based bactericide early in infection stages.\n2. Never work in wet fields to prevent spreading bacteria.\n3. Purchase certified pathogen-free seeds next planting season.' },
  { id: 19, crop: 'Pepper Bell', organ: 'leaf',   status: 'Pepper Bell Healthy',                               reason: 'Thriving bell pepper foliage. Firm calcium structure prevents blossom-end rot and supports heavy vegetable loads.',  treatment: '1. Maintain a consistent watering schedule to support calcium uptake.\n2. Use organic straw mulch around plant root zones.\n3. Stake plants to keep leaves elevated from soil splash.' },
  // Potato
  { id: 20, crop: 'Potato',      organ: 'leaf',   status: 'Potato Early Blight (Alternaria solani)',            reason: 'Fungal infection forming concentric target-board dark rings on older leaves. Thrives in alternating wet and dry temperature conditions.',  treatment: '1. Apply organic copper fungicides or Trichoderma bio-fungicides.\n2. Implement 3-year crop rotation with non-solanaceous crops.\n3. Use drip irrigation to keep potato leaves completely dry.' },
  { id: 21, crop: 'Potato',      organ: 'leaf',   status: 'Potato Late Blight (Phytophthora infestans)',        reason: 'Highly aggressive oomycete pathogen causing water-soaked dark lesions and white fungal growth under leaves. Thrives in cool, wet weather.',  treatment: '1. Destroy cull piles and remove all volunteer potatoes immediately.\n2. Apply preventative copper fungicides during high-humidity weather periods.\n3. Harvest tubers only after potato vines are dead for at least 2 weeks.' },
  { id: 22, crop: 'Potato',      organ: 'leaf',   status: 'Potato Healthy',                                    reason: 'Vigorous potato foliage with dense root tuberization and strong, active defense metabolites detected.',  treatment: '1. Hill potatoes regularly to protect tubers from sunlight.\n2. Practice crop rotation with rye or clover green manure.\n3. Scout for early Colorado potato beetle activity on leaves.' },
  // Raspberry
  { id: 23, crop: 'Raspberry',   organ: 'leaf',   status: 'Raspberry Healthy',                                 reason: 'Thriving raspberry foliage. Balanced potassium and nitrogen ratios support abundant sugar synthesis and sweet berry yields.',  treatment: '1. Maintain organic mulch layer to suppress grass weeds.\n2. Prune old fruited floricanes to ground in winter season.\n3. Trellis canes to ensure good sun exposure on all sides.' },
  // Soybean
  { id: 24, crop: 'Soybean',     organ: 'leaf',   status: 'Soybean Healthy',                                   reason: 'Healthy soybean crop showing highly active nitrogen-fixing root nodules (Rhizobium) and dark green chlorophyll leaves.',  treatment: '1. Maintain crop rotation cycles with corn or wheat.\n2. Test soil regularly for active phosphorus and potassium levels.\n3. Scout for early defoliator caterpillars and aphid colonies.' },
  // Squash
  { id: 25, crop: 'Squash',      organ: 'leaf',   status: 'Squash Powdery Mildew (Podosphaera xanthii)',        reason: 'Fungal pathogen producing powdery white spots on mature leaves. Blocks sunlight absorption, leading to weak, declining vines.',  treatment: '1. Spray organic neem oil or horticultural mineral oil.\n2. Plant squash in full sun locations to prevent spore germination.\n3. Space plants widely to increase structural airflow between vines.' },
  // Strawberry
  { id: 26, crop: 'Strawberry',  organ: 'leaf',   status: 'Strawberry Leaf Scorch (Diplocarpon earliana)',      reason: 'Fungal disease creating dark purplish leaf blotches that dry out, making leaves appear scorched. Favored by wet spring months.',  treatment: '1. Plant pathogen-free certified runner plants next season.\n2. Clear old dead leaves from beds during winter dormancy.\n3. Avoid overhead watering; install drip lines under straw mulch.' },
  { id: 27, crop: 'Strawberry',  organ: 'leaf',   status: 'Strawberry Healthy',                                reason: 'Perfect healthy strawberry foliage showing vigorous runner formation and robust crowns ready for fruiting cycles.',  treatment: '1. Mulch strawberry beds with clean wheat straw in early spring.\n2. Apply balanced organic fruit fertilizer monthly during season.\n3. Monitor for early slug or spider mite infestation signs.' },
  // Tomato
  { id: 28, crop: 'Tomato',      organ: 'fruit',  status: 'Tomato Bacterial Spot (Xanthomonas perforans)',      reason: 'Bacterial pathogen creating small dark spots with yellow halos on both leaves and fruit surface. Thrives in warm temperatures combined with splash rainfall.',  treatment: '1. Spray copper hydroxide bactericide early in the morning.\n2. Avoid working in fields when tomato foliage is wet or damp.\n3. Rogue out heavily infected individual plants to stop spread.' },
  { id: 29, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Early Blight (Alternaria solani)',            reason: 'Fungal infection forming concentric target-board dark rings on older tomato leaves. Thrives in warm, humid alternating cycles.',  treatment: '1. Remove lower leaves up to 12 inches high to prevent splash spores.\n2. Apply copper fungicides or Trichoderma bio-pesticides weekly.\n3. Switch to drip irrigation and lay clean straw mulch around base.' },
  { id: 30, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Late Blight (Phytophthora infestans)',        reason: 'Aggressive water-mould pathogen causing dark greasy lesions and white downy growth under leaves. Spreads rapidly in cool, wet weather.',  treatment: '1. Destroy volunteer tomato plants and prune for high airflow.\n2. Spray preventative copper fungicides when humidity exceeds 85%.\n3. Instantly harvest viable fruit and destroy declining infected vines.' },
  { id: 31, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Leaf Mold (Passalora fulva)',                 reason: 'Fungal infection causing pale green leaf spots that develop olive-green velvet mold underneath. Favored by high greenhouse humidity.',  treatment: '1. Increase ventilation and exhaust fans to keep humidity below 70%.\n2. Prune overlapping leaves to optimize wind movement between plants.\n3. Plant leaf-mold resistant tomato cultivars next season.' },
  { id: 32, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Septoria Leaf Spot (Septoria lycopersici)',   reason: 'Fungal disease producing small, circular spots with dark borders and grey centers. Starts on lower leaves after rain splash.',  treatment: '1. Mulch under tomato vines to block spores rising from the soil.\n2. Apply preventative copper fungicides at first leaf spot sighting.\n3. Avoid overhead watering; irrigate directly at the soil base.' },
  { id: 33, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Spider Mites (Tetranychus vitae)',             reason: 'Tiny arachnid pests sucking plant sap under leaves, creating fine webbing and yellow speckling damage. Promoted by hot, dry, dusty weather.',  treatment: '1. Spray leaves thoroughly with insecticidal soap or neem oil wash.\n2. Maintain adequate watering to prevent drought stress conditions.\n3. Release predatory mites (Phytoseiulus persimilis) as bio-control.' },
  { id: 34, crop: 'Tomato',      organ: 'fruit',  status: 'Tomato Target Spot (Corynespora cassiicola)',         reason: 'Fungal disease creating small pinpoint spots that expand into target-like concentric circles on tomato leaves, stems, and fruit.',  treatment: '1. Apply organic copper fungicide early in the crop cycle.\n2. Space plants widely to increase internal canopy drying rates.\n3. Implement crop rotation with corn to degrade infected crop residue.' },
  { id: 35, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Yellow Leaf Curl Virus (TYLCV)',               reason: 'Viral disease transmitted by Bemisia tabaci Whiteflies. Leaves curl upward, turn yellow, and plant growth becomes severely stunted.',  treatment: '1. Control whitefly populations using neem oil or yellow sticky cards.\n2. Install fine mesh insect netting over nurseries and seedbeds.\n3. Rogue out and bury symptomatic plants immediately upon detection.' },
  { id: 36, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Mosaic Virus (ToMV)',                         reason: 'Highly contagious viral infection causing mottled dark/light green mosaic patterns and distorted fern-like leaf deformations.',  treatment: '1. Clean hands, boots, and tools with soap before handling tomatoes.\n2. Uproot and burn infected plants; do not compost ToMV plant residues.\n3. Use certified virus-free tomato seeds from reputable nurseries.' },
  { id: 37, crop: 'Tomato',      organ: 'leaf',   status: 'Tomato Healthy',                                     reason: 'Vigorous tomato plant. Sleek cuticle walls, high transpiration balance, and fully active photosynthetic sugar production confirmed.',  treatment: '1. Maintain balanced nitrogen, phosphorus, and calcium fertilization.\n2. Practice structural pruning of sucker branches weekly.\n3. Scout for early insect pests and eggs twice weekly.' },
];
// Tracks when quota was exceeded so we skip the API until cooldown expires

const analyzeWithGeminiVision = async (base64Image, mimeType = 'image/jpeg') => {
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY || '';
  if (!apiKey) throw new Error('No Gemini API key configured in .env');

  const prompt = `You are an expert agricultural plant pathologist AI. Carefully analyze this crop image and provide a precise disease diagnosis.

Instructions:
- Identify the plant species (tomato, potato, corn, apple, grape, pepper, peach, etc.)
- Identify if the image shows a LEAF, FRUIT, STEM, or WHOLE PLANT
- Diagnose the specific disease or confirm if healthy
- Provide a confidence percentage based on visual symptom clarity (0–100%)
- Give a detailed physiological cause explanation
- Provide exactly 3 specific, actionable treatment/remediation steps

Return ONLY a valid JSON object with this exact structure (no markdown, no extra text):
{
  "crop": "Plant species name (e.g. Tomato, Apple, Corn)",
  "organ": "leaf | fruit | stem | whole plant",
  "status": "Full disease name with pathogen in parentheses, or 'CropName Healthy'",
  "confidence": 85,
  "reason": "Detailed scientific explanation of the disease cause, symptoms, and conditions that promote it",
  "treatment": "1. First specific treatment step\\n2. Second specific treatment step\\n3. Third specific treatment step"
}`;

  // Try models in priority order
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  let lastError = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [
              { inline_data: { mime_type: mimeType, data: base64Image } },
              { text: prompt }
            ]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 8192 }
        })
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.error(`Gemini [${model}] HTTP ${response.status}:`, errBody);

        if (response.status === 429) {
          // Parse retryDelay from the error if available, else default to 60s
          let cooldownMs = 65_000;
          try {
            const errJson = JSON.parse(errBody);
            const retryDelay = errJson?.error?.details?.find(d => d.retryDelay)?.retryDelay;
            if (retryDelay) {
              const secs = parseInt(retryDelay.replace('s', ''), 10);
              if (!isNaN(secs)) cooldownMs = (secs + 5) * 1000;
            }
          } catch { /* ignore parse error */ }
          _quotaCooldownUntil = Date.now() + cooldownMs;
          console.warn(`⏳ Quota exhausted. Archive classifier active for ${Math.ceil(cooldownMs/1000)}s`);
        }

        lastError = new Error(`HTTP ${response.status}: ${errBody.slice(0, 200)}`);
        continue; // try next model
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!rawText) {
        console.error(`Gemini [${model}] empty response:`, JSON.stringify(data));
        lastError = new Error('Empty response from Gemini');
        continue;
      }

      // Strip markdown fences and parse JSON
      const jsonText = rawText
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();

      // Extract just the JSON object if there's surrounding text
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error(`Gemini [${model}] no JSON found in:`, rawText.slice(0, 300));
        lastError = new Error('No JSON in Gemini response');
        continue;
      }

      console.log(`✓ Gemini Vision [${model}] responded successfully`);
      return JSON.parse(jsonMatch[0]);

    } catch (err) {
      console.error(`Gemini [${model}] exception:`, err.message);
      lastError = err;
    }
  }

  throw lastError || new Error('All Gemini models failed');
};

// ─── Archive-Trained Nearest-Centroid Classifier (offline) ─────────────────
let _classProfiles = null;

const loadClassProfiles = async () => {
  if (_classProfiles) return _classProfiles;
  try {
    const res = await fetch('/model/class_profiles.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _classProfiles = await res.json();
    console.log(`✓ Loaded ${_classProfiles.totalClasses} archive class profiles`);
    return _classProfiles;
  } catch (err) {
    console.warn('Could not load class_profiles.json:', err.message);
    return null;
  }
};

// Extract the same 57-dim feature vector used during build_classifier.cjs
const extractQueryFeatures = (imgElement) => {
  const BINS = 16;
  const SIZE = 64;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE; canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(imgElement, 0, 0, SIZE, SIZE);
  const data = ctx.getImageData(0, 0, SIZE, SIZE).data;

  const rHist = new Array(BINS).fill(0);
  const gHist = new Array(BINS).fill(0);
  const bHist = new Array(BINS).fill(0);
  let rSum = 0, gSum = 0, bSum = 0;
  let darkCount = 0, brownCount = 0, yellowCount = 0, whiteCount = 0;
  const total = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    rSum += r; gSum += g; bSum += b;
    rHist[Math.min(BINS - 1, Math.floor(r * BINS / 256))]++;
    gHist[Math.min(BINS - 1, Math.floor(g * BINS / 256))]++;
    bHist[Math.min(BINS - 1, Math.floor(b * BINS / 256))]++;
    if (r < 60 && g < 60 && b < 60) darkCount++;
    if (r > 110 && g < 85 && b < 60) brownCount++;
    if (r > 170 && g > 150 && b < 80) yellowCount++;
    if (r > 210 && g > 210 && b > 210) whiteCount++;
  }

  const norm = arr => arr.map(v => v / total);
  return [
    ...norm(rHist), ...norm(gHist), ...norm(bHist),
    rSum / total / 255,
    gSum / total / 255,
    bSum / total / 255,
    darkCount / total,
    brownCount / total,
    yellowCount / total,
    whiteCount / total,
    Math.max(0, (gSum - rSum) / (total * 255)),
    Math.max(0, (rSum - gSum) / (total * 255)),
  ];
};

const cosineSimilarity = (a, b) => {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot   += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const classifyWithProfiles = async (imgElement) => {
  const profiles = await loadClassProfiles();
  if (!profiles || !profiles.profiles?.length) return null;

  const query = extractQueryFeatures(imgElement);

  let bestSim = -Infinity, bestProfile = null;
  for (const profile of profiles.profiles) {
    const sim = cosineSimilarity(query, profile.centroid);
    if (sim > bestSim) { bestSim = sim; bestProfile = profile; }
  }

  if (!bestProfile) return null;

  // Look up detailed reason + treatment from PLANTVILLAGE_DB
  const dbEntry = PLANTVILLAGE_DB.find(d => d.status === bestProfile.status)
    || PLANTVILLAGE_DB.find(d => bestProfile.status.includes(d.crop))
    || PLANTVILLAGE_DB[29];

  // Convert cosine similarity [0,1] → confidence percentage [55,96]
  const conf = Math.min(96, Math.max(55, (bestSim * 100 * 0.7 + 30))).toFixed(1);

  return {
    crop:   bestProfile.crop,
    organ:  dbEntry.organ  || 'leaf',
    status: bestProfile.status,
    confidence: parseFloat(conf),
    reason:    dbEntry.reason    || 'Visual pattern matched from PlantVillage archive dataset.',
    treatment: dbEntry.treatment || '1. Consult a local agronomist.\n2. Monitor plant daily.\n3. Apply preventative fungicide.',
    isOfflineFallback: true
  };
};

// ─── Main Hook ────────────────────────────────────────────────────────────────
export function useCropHealth() {
  const [landPhoto, setLandPhoto] = useLocalStorage('km_land_photo', null);
  const [scanHistory, setScanHistory] = useLocalStorage('km_scan_history', []);

  // Dynamically clear cached mock entries from the user's local storage if they exist
  useEffect(() => {
    if (Array.isArray(scanHistory) && scanHistory.some(s => s.id === 1 || s.id === 2)) {
      setScanHistory(prev => prev.filter(s => s.id !== 1 && s.id !== 2));
    }
  }, [scanHistory, setScanHistory]);

  const diagnoseCropDisease = (fileName, fileDataUrl) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = fileDataUrl;

      img.onload = async () => {
        try {
          let result;

          if (navigator.onLine && import.meta.env?.VITE_GEMINI_API_KEY) {
            try {
              // ── PRIMARY: Gemini Vision analysis ──────────────────────────
              const base64 = fileDataUrl.split(',')[1];
              const mimeMatch = fileDataUrl.match(/data:([^;]+);/);
              const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';

              console.log('🔍 Calling Gemini Vision API...');
              const geminiResult = await analyzeWithGeminiVision(base64, mime);

              result = {
                id: Date.now(),
                date: new Date().toISOString().split('T')[0],
                crop: geminiResult.crop || 'Unknown Plant',
                organ: geminiResult.organ || 'leaf',
                status: geminiResult.status || 'Analysis Complete',
                confidence: `${Math.min(99, Math.max(50, geminiResult.confidence || 80)).toFixed(1)}%`,
                reason: geminiResult.reason || 'Visual analysis completed.',
                treatment: geminiResult.treatment || '1. Consult local agronomist.\n2. Monitor plant daily.\n3. Apply preventative fungicide.',
                photo: fileDataUrl,
                source: 'Gemini Vision AI'
              };
            } catch (apiErr) {
              console.warn('Gemini Vision API failed, using archive classifier:', apiErr);
              // ── FALLBACK: Archive-trained nearest-centroid classifier ─────
              const offlineResult = await classifyWithProfiles(img);
              result = {
                id: Date.now(),
                date: new Date().toISOString().split('T')[0],
                ...offlineResult,
                confidence: `${offlineResult.confidence}%`,
                photo: fileDataUrl,
                source: 'Archive Classifier (Offline)'
              };
            }
          } else {
            // ── OFFLINE: Archive-trained nearest-centroid classifier ──────
            const offlineResult = await classifyWithProfiles(img);
            result = {
              id: Date.now(),
              date: new Date().toISOString().split('T')[0],
              ...offlineResult,
              confidence: `${offlineResult.confidence}%`,
              photo: fileDataUrl,
              source: 'Archive Classifier (Offline)'
            };
          }

          setScanHistory(prev => [result, ...prev.slice(0, 19)]);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = (err) => {
        reject(new Error('Failed to load image: ' + err));
      };
    });
  };

  const clearScanHistory = () => {
    setScanHistory([]);
  };

  return {
    landPhoto,
    setLandPhoto,
    scanHistory,
    diagnoseCropDisease,
    clearScanHistory
  };
}
