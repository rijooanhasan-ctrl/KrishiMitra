import { useLocalStorage } from './useLocalStorage';

const SAMPLE_BOT_REPLIES = {
  English: {
    welcome: "Namaskar! I am KrishiMitra AI, your rural tech advisor. How can I help you today?",
    soil: "In your {soilType} soil, growing {crop} is ideal. Ensure you maintain {irrigation} irrigation for maximum yield.",
    pest: "For organic pest control, spray neem oil solution (5ml per liter of water) mixed with soap early in the morning.",
    fertilizer: "Apply Urea and Superphosphate in a 4:2 ratio during early growth stages. Consider adding vermicompost to improve soil aeration.",
    weather: "Based on local forecasts, light rain is expected on Friday. Postpone pesticide sprays to avoid wash-off.",
    fallback: "That is an excellent farming query. Based on your district, I recommend contacting the local Krishi Vigyan Kendra (Farming Science Center) at 1800-180-1551, or let me know if you want strategic details about crop rotation!"
  },
  Hindi: {
    welcome: "नमस्कार! मैं कृषि मित्र एआई हूं। आज मैं आपकी क्या सहायता कर सकता हूं?",
    soil: "आपकी {soilType} मिट्टी में, {crop} उगाना सबसे अच्छा है। अधिकतम उपज के लिए {irrigation} सिंचाई का उपयोग करें।",
    pest: "जैविक कीट नियंत्रण के लिए, सुबह-सुबह साबुन के साथ मिश्रित नीम के तेल का घोल (5 मिली प्रति लीटर पानी) छिड़कें।",
    fertilizer: "शुरुआती विकास चरणों में 4:2 के अनुपात में यूरिया और सुपरफॉस्फेट डालें। मिट्टी को उपजाऊ बनाने के लिए केंचुआ खाद का प्रयोग करें।",
    weather: "मौसम के पूर्वानुमान के अनुसार शुक्रवार को हल्की बारिश की संभावना है। कीटनाशक छिड़काव स्थगित करें।",
    fallback: "यह एक महत्वपूर्ण कृषि प्रश्न है। आपकी सहायता के लिए आप किसान कॉल सेंटर टोल-फ्री नंबर 1800-180-1551 पर भी कॉल कर सकते हैं। क्या आप कुछ और जानना चाहते हैं?"
  },
  Marathi: {
    welcome: "नमस्कार! मी कृषि मित्र AI आहे. आज मी तुम्हाला कशी मदत करू शकतो?",
    soil: "तुमच्या {soilType} मातीमध्ये, {crop} ची लागवड करणे सर्वात योग्य आहे. चांगल्या पिकासाठी {irrigation} सिंचन पद्धती वापरा.",
    pest: "सेंद्रिय कीड नियंत्रणासाठी, सकाळी लवकर साबणयुक्त पाण्यात कडुलिंबाचे तेल (५ मिली प्रति लीटर) मिसळून फवारणी करा.",
    fertilizer: "पिकाच्या सुरुवातीच्या काळात युरिया आणि सुपरफॉस्फेटचे ४:२ प्रमाणात खत द्या. जमिनीची सुपीकता वाढवण्यासाठी गांडूळ खताचा वापर करा.",
    weather: "हवामान अंदाजानुसार शुक्रवारी हलका पाऊस पडण्याची शक्यता आहे. कीटकनाशक फवारणी पुढे ढकला.",
    fallback: "हा अत्यंत महत्त्वाचा शेतीविषयक प्रश्न आहे. अधिक माहितीसाठी आपण शासकीय शेतकरी मदत केंद्र १८००-१८०-१५५१ वर संपर्क साधू शकता. तुम्हाला पीक फेरपालटाबद्दल जाणून घ्यायचे आहे का?"
  },
  Telugu: {
    welcome: "నమస్కారం! నేను కృషిమిత్ర AI. ఈరోజు మీకు ఎలా సహాయపడగలను?",
    soil: "మీ {soilType} నేలలో {crop} పంట వేయడం చాలా మంచిది. ఎక్కువ దిగుబడి కోసం {irrigation} నీటి పారుదల వాడండి.",
    pest: "సేంద్రీయ తెగుళ్ల నివారణకు, ఉదయాన్నే వేప నూనె (లీటరు నీటికి 5 మి.లీ) మరియు సబ్బు ద్రావణాన్ని పిచికారీ చేయండి.",
    fertilizer: "మొలకెత్తే దశలో యూరియా మరియు సూపర్ ఫాస్ఫేట్‌లను 4:2 నిష్పత్తిలో వేయండి. నేల నాణ్యత పెంచడానికి వర్మికంపోస్ట్ వాడండి.",
    weather: "వాతావరణ సూచన ప్రకారం శుక్రవారం తేలికపాటి వర్షం కురిసే అవకాశం ఉంది. పురుగుమందుల పిచికారీని వాయిదా వేయండి.",
    fallback: "ఇది చాలా మంచి ప్రశ్న. మరిన్ని వివరాల కోసం మీరు కిసాన్ కాల్ సెంటర్ 1800-180-1551 కు కాల్ చేయవచ్చు."
  },
  Tamil: {
    welcome: "வணக்கம்! நான் கிருஷிமித்ரா AI. இன்று உங்களுக்கு நான் எவ்வாறு உதவ முடியும்?",
    soil: "உங்கள் {soilType} மண்ணில், {crop} பயிரிடுவது மிகவும் சிறந்தது. அதிக மகசூலுக்கு {irrigation} பாசனத்தை உறுதிப்படுத்தவும்.",
    pest: "இயற்கை பூச்சி கட்டுப்பாட்டுக்கு, அதிகாலையில் வேப்பெண்ணெய் கரைசல் (லிட்டருக்கு 5 மி.லி) சோப்புடன் கலந்து தெளிக்கவும்.",
    fertilizer: "தொடக்க வளர்ச்சி நிலைகளில் யூரியா மற்றும் சூப்பர் பாஸ்பேட்டை 4:2 என்ற விகிதத்தில் பயன்படுத்தவும். மண்புழு உரம் சேர்க்கவும்.",
    weather: "வானிலை முன்னறிவிப்பின்படி வெள்ளிக்கிழமை லேசான மழை பெய்ய வாய்ப்புள்ளது. பூச்சிக்கொல்லி தெளிப்பதை ஒத்திவைக்கவும்.",
    fallback: "இது ஒரு சிறந்த விவசாய கேள்வி. மேலும் விவரங்களுக்கு கிசான் கால் சென்டர் 1800-180-1551 ஐ தொடர்பு கொள்ளவும்."
  },
  Kannada: {
    welcome: "ನಮಸ್ಕಾರ! ನಾನು ಕೃಷಿಮಿತ್ರ AI. ಇಂದು ನಿಮಗೆ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    soil: "ನಿಮ್ಮ {soilType} ಮಣ್ಣಿನಲ್ಲಿ, {crop} ಬೆಳೆಯುವುದು ಸೂಕ್ತವಾಗಿದೆ. ಗರಿಷ್ಠ ಇಳುವರಿಗಾಗಿ {irrigation} ನೀರಾವರಿಯನ್ನು ನಿರ್ವಹಿಸಿ.",
    pest: "ಸಾವಯವ ಕೀಟ ನಿಯಂತ್ರಣಕ್ಕಾಗಿ, ಮುಂಜಾನೆ ಸಾಬೂನು ಮಿಶ್ರಿತ ಬೇವಿನ ಎಣ್ಣೆ ದ್ರಾವಣವನ್ನು (ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 5 ಮಿಲಿ) ಸಿಂಪಡಿಸಿ.",
    fertilizer: "ಬೆಳವಣಿಗೆಯ ಆರಂಭಿಕ ಹಂತಗಳಲ್ಲಿ ಯೂರಿಯಾ ಮತ್ತು ಸೂಪರ್ ಫಾಸ್ಫೇಟ್ ಅನ್ನು 4:2 ಅನುಪಾತದಲ್ಲಿ ಬಳಸಿ. ಮಣ್ಣಿನ ಗಾಳಿಯಾಡುವಿಕೆಯನ್ನು ಸುಧಾರಿಸಲು ವರ್ಮಿಕಾಂಪೋಸ್ಟ್ ಸೇರಿಸಿ.",
    weather: "ಸ್ಥಳೀಯ ಮುನ್ಸೂಚನೆಯ ಪ್ರಕಾರ ಶುಕ್ರವಾರ ಹಗುರ ಮಳೆಯಾಗುವ ನಿರೀಕ್ಷೆಯಿದೆ. ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆಯನ್ನು ಮುಂದೂಡಿ.",
    fallback: "ಇದು ಅತ್ಯುತ್ತಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯಾಗಿದೆ. ಹೆಚ್ಚಿನ ವಿವರಗಳಿಗಾಗಿ ನೀವು ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ 1800-180-1551 ಗೆ ಕರೆ ಮಾಡಬಹುದು."
  }
};

export function useAIAssistant(farmProfile = null) {
  const [language, setLanguage] = useLocalStorage('km_ai_lang', 'English');
  const [messages, setMessages] = useLocalStorage('km_ai_messages', [
    {
      id: 1,
      sender: 'bot',
      text: SAMPLE_BOT_REPLIES[language]?.welcome || SAMPLE_BOT_REPLIES['English'].welcome,
      time: '10:00 AM'
    }
  ]);

  const changeLanguage = (newLang) => {
    setLanguage(newLang);
    // Reset welcome message with selected language
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: SAMPLE_BOT_REPLIES[newLang]?.welcome || SAMPLE_BOT_REPLIES['English'].welcome,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const getBotResponse = (userText) => {
    const text = userText.toLowerCase();
    const replies = SAMPLE_BOT_REPLIES[language] || SAMPLE_BOT_REPLIES['English'];
    
    const crop = (farmProfile?.crops && farmProfile.crops[0]) || 'Crops';
    const soilType = farmProfile?.soilType || 'Loam';
    const irrigation = farmProfile?.irrigationType || 'Drip';

    let responseText = replies.fallback;

    // Soil keywords in English, Kannada, Hindi, Marathi, Telugu, Tamil (both transliterated and native scripts)
    const soilKeywords = [
      'soil', 'mitti', 'mati', 'nela', 'man', 'jameen', 'bhumi', 'mannu', 'mannina', 'nilam', 'earth', 'mud', 'land', 'clay', 'loam',
      'ಮಣ್ಣು', 'ಮಣ್ಣಿನ', 'ನೆಲ', 'ಭೂಮಿ', 'ಮಣ್ಣಿಗೆ',
      'मिट्टी', 'भूमि', 'मृदा', 'जमीन',
      'माती',
      'నేల', 'నేలకు', 'మట్టి',
      'மண்', 'மண்ணிற்கு', 'நிலம்'
    ];

    // Pest / Disease keywords in English, Kannada, Hindi, Marathi, Telugu, Tamil (both transliterated and native scripts)
    const pestKeywords = [
      'pest', 'insect', 'keeda', 'rog', 'puzhu', 'disease', 'keeta', 'roga', 'hulu', 'hula', 'purugu', 'poochi', 'noi', 'beemari',
      'bug', 'worm', 'caterpillar', 'infestation', 'fungus', 'spot', 'leaf', 'spray', 'pesticide',
      'ಕೀಟ', 'ರೋಗ', 'ಹುಳು', 'ಕೀಟನಾಶಕ', 'ರೋಗಗಳು', 'ಕಲೆಗಳು', 'ಸಿಂಪಡಣೆ', 'ಕೀಟ ನಿಯಂತ್ರಣ',
      'कीट', 'कीड़ा', 'कीड़े', 'रोग', 'बीमारी', 'कीटनाशक', 'छिड़काव',
      'कीड', 'कीटक', 'रोग', 'किडा', 'फवारणी',
      'తెగులు', 'తెగుళ్లు', 'పురుగు', 'వ్యాధి', 'పిచికారీ',
      'பூச்சி', 'நோய்', 'வண்டு', 'வண்டுகள்', 'தெளிக்கவும்'
    ];

    // Fertilizer keywords in English, Kannada, Hindi, Marathi, Telugu, Tamil (both transliterated and native scripts)
    const fertilizerKeywords = [
      'fertilizer', 'khat', 'urea', 'khad', 'eruv', 'gobbara', 'uram', 'urvarak', 'manure', 'compost', 'npk', 'phosphate', 'potash',
      'ಗೊಬ್ಬರ', 'ರಸಗೊಬ್ಬರ', 'ಯೂರಿಯಾ', 'ಖಾತ', 'ಗೊಬ್ಬರದ',
      'खाद', 'यूरिया', 'उर्वरक',
      'खत', 'युरिया', 'खते',
      'ఎరువు', 'ఎరువులు', 'యూరియా',
      'உரம்', 'உரங்கள்', 'யூரியா'
    ];

    // Weather / Rain keywords in English, Kannada, Hindi, Marathi, Telugu, Tamil (both transliterated and native scripts)
    const weatherKeywords = [
      'weather', 'rain', 'mausam', 'paus', 'varsham', 'male', 'havamana', 'vanilai', 'mazhai', 'monsoon', 'cloud', 'temperature', 'forecast',
      'ಮಳೆ', 'ಹವಾಮಾನ', 'ಮಳೆಯ', 'ಮೇಘ', 'ಮಳೆಯಾಗಲಿದೆಯೇ',
      'मौसम', 'बारिश', 'वर्षा', 'घटा', 'पानी',
      'हवामान', 'पाऊस', 'ढग',
      'వాతావరణ', 'వర్షం', 'వాన', 'వాతావరణం',
      'வானிலை', 'மழை', 'மேகம்'
    ];

    if (soilKeywords.some(kw => text.includes(kw))) {
      responseText = replies.soil
        .replace('{soilType}', soilType)
        .replace('{crop}', crop)
        .replace('{irrigation}', irrigation);
    } else if (pestKeywords.some(kw => text.includes(kw))) {
      responseText = replies.pest;
    } else if (fertilizerKeywords.some(kw => text.includes(kw))) {
      responseText = replies.fertilizer;
    } else if (weatherKeywords.some(kw => text.includes(kw))) {
      responseText = replies.weather;
    }

    return responseText;
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      time
    };

    setMessages(prev => [...prev, userMsg]);

    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY || '';

    // If online and Gemini key is present, perform a live search-grounded chat!
    if (navigator.onLine && apiKey) {
      const typingId = Date.now() + 1;
      // Add a temporary typing indicator
      setMessages(prev => [...prev, {
        id: typingId,
        sender: 'bot',
        text: 'Thinking...',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isTyping: true
      }]);

      try {
        const crop = (farmProfile?.crops && farmProfile.crops[0]) || 'Crops';
        const soilType = farmProfile?.soilType || 'Loam';
        const irrigation = farmProfile?.irrigationType || 'Drip';
        const state = farmProfile?.state || 'Maharashtra';
        const district = farmProfile?.district || 'Nagpur';

        const systemPrompt = `You are KrishiMitra AI, a highly encouraging and knowledgeable rural technology agricultural advisor for Indian farmers. 
Please respond strictly in the language: ${language}.
Context of the farmer:
- State: ${state}
- District: ${district}
- Soil: ${soilType}
- Main Crop: ${crop}
- Irrigation: ${irrigation}

When appropriate, perform Google Search grounding to retrieve real-time weather forecasts, current Mandi prices for commodities in their area, or regional farming advisory details. Maintain high-contrast, structured, easy-to-read formatting suited for mobile screens. Keep it highly practical and localized.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nFarmer's message: ${text}` }]
            }],
            tools: [{
              googleSearch: {} // Enable real-time Google Search grounding!
            }]
          })
        });

        if (!response.ok) throw new Error(`Gemini API call failed with status ${response.status}`);
        const data = await response.json();
        const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (replyText) {
          setMessages(prev => prev.map(msg => 
            msg.id === typingId 
              ? { ...msg, text: replyText, isTyping: false }
              : msg
          ));
          return;
        }
      } catch (error) {
        console.warn("Gemini API grounded chat failed, falling back to offline advisor:", error);
        // Remove typing indicator before fallback
        setMessages(prev => prev.filter(msg => msg.id !== typingId));
      }
    }

    // Fallback offline simulator if no API key or network is offline
    setTimeout(() => {
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: getBotResponse(text),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    }, 850);
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: SAMPLE_BOT_REPLIES[language]?.welcome || SAMPLE_BOT_REPLIES['English'].welcome,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return {
    language,
    changeLanguage,
    messages,
    sendMessage,
    clearChat
  };
}
