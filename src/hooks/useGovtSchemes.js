import { useMemo } from 'react';

// Static offline Government Schemes Database
const SCHEMES_DATABASE = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    authority: 'Central Government of India',
    benefits: '₹6,000 direct income support per year in 3 equal installments.',
    eligibilityText: 'All landholding farmer families across India, especially small and marginal farmers.',
    minSizeHectares: 0,
    maxSizeHectares: 100, // virtually any size
    states: ['All'],
    crops: ['All'],
    link: 'https://pmkisan.gov.in',
    status: 'Active - Apply Online'
  },
  {
    id: 'drip-subsidy',
    name: 'Micro-Irrigation Subsidy Scheme',
    authority: 'State Department of Agriculture',
    benefits: '75% to 90% subsidy on installation of Drip & Sprinkler irrigation systems.',
    eligibilityText: 'Small and marginal farmers holding less than 2 Hectares of cultivable land.',
    minSizeHectares: 0,
    maxSizeHectares: 2.0,
    states: ['Maharashtra', 'Rajasthan', 'Karnataka', 'Telangana', 'Tamil Nadu', 'Punjab', 'Uttar Pradesh'],
    crops: ['All'],
    link: 'https://krishi.maharashtra.gov.in',
    status: 'High Subsidy - Open'
  },
  {
    id: 'pmfby-insurance',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    authority: 'Central & State Joint Insurance',
    benefits: 'Comprehensive crop insurance covering risk from sowing to post-harvest at a uniform premium of only 1.5% to 2.0%.',
    eligibilityText: 'All farmers growing notified food crops, oilseeds, and commercial crops.',
    minSizeHectares: 0,
    maxSizeHectares: 50,
    states: ['All'],
    crops: ['Wheat', 'Paddy', 'Cotton', 'Tomato', 'Onion'],
    link: 'https://pmfby.gov.in',
    status: 'Active for Kharif/Rabi'
  },
  {
    id: 'kusum-solar',
    name: 'PM-KUSUM Solar Pump Scheme',
    authority: 'Ministry of New & Renewable Energy',
    benefits: '60% subsidy for installation of off-grid solar agricultural pumps (3HP to 10HP).',
    eligibilityText: 'Farmers having a dry source of irrigation or requiring solar backup. Priority to drip/sprinkler users.',
    minSizeHectares: 0.5,
    maxSizeHectares: 10,
    states: ['All'],
    crops: ['All'],
    link: 'https://mnre.gov.in',
    status: 'Applications Open'
  },
  {
    id: 'soil-health-card',
    name: 'National Soil Health Card Scheme',
    authority: 'Department of Agriculture & Cooperation',
    benefits: 'Free soil nutrient testing (N, P, K, pH, EC, Organic Carbon) and crop-specific fertilizer recommendation cards.',
    eligibilityText: 'All operational agricultural landholders across India.',
    minSizeHectares: 0,
    maxSizeHectares: 100,
    states: ['All'],
    crops: ['All'],
    link: 'https://soilhealth.dac.gov.in',
    status: 'Free Testing - Walk-in'
  },
  {
    id: 'state-seed-subsidy',
    name: 'Certified Seed Distribution Subsidy',
    authority: 'State Seed Corporation',
    benefits: '50% subsidy on high-yielding certified seeds of Wheat, Paddy, and Pulses.',
    eligibilityText: 'Small and marginal farmers residing in the respective districts.',
    minSizeHectares: 0,
    maxSizeHectares: 5,
    states: ['Maharashtra', 'Rajasthan', 'Karnataka', 'Punjab'],
    crops: ['Wheat', 'Paddy'],
    link: 'https://seednet.gov.in',
    status: 'Seasonal Subsidy'
  }
];

export function useGovtSchemes(farmProfile = null) {
  const schemes = useMemo(() => {
    if (!farmProfile) {
      // If onboarding isn't done, show all standard central schemes
      return SCHEMES_DATABASE.filter(s => s.states.includes('All'));
    }

    const { state, farmSize, sizeUnit, crops } = farmProfile;
    
    // Normalize size to Hectares (1 Hectare ≈ 2.47 Acres)
    let sizeInHectares = parseFloat(farmSize) || 0;
    if (sizeUnit === 'Acres') {
      sizeInHectares = sizeInHectares / 2.47;
    }

    return SCHEMES_DATABASE.filter(scheme => {
      // 1. Filter by State (matches specific state or 'All')
      const stateMatch = scheme.states.includes('All') || (state && scheme.states.includes(state));
      if (!stateMatch) return false;

      // 2. Filter by Farm Size
      const sizeMatch = sizeInHectares >= scheme.minSizeHectares && sizeInHectares <= scheme.maxSizeHectares;
      if (!sizeMatch) return false;

      // 3. Filter by Crop (matches if 'All' or if crop is in the grower's crop list)
      const cropMatch = scheme.crops.includes('All') || 
                         (crops && crops.some(c => scheme.crops.includes(c)));
      if (!cropMatch) return false;

      return true;
    });
  }, [farmProfile]);

  return {
    schemes,
    allSchemes: SCHEMES_DATABASE
  };
}
