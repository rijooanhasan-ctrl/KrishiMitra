import React, { useState, useRef, useEffect } from 'react';
import { Send, Languages, Mic, Trash2, Bot, User, Sparkles } from 'lucide-react';

// Lightweight inline markdown → JSX renderer for Gemini API responses
function renderMarkdown(text) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let listItems = [];
  let key = 0;

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key++} className="list-disc list-inside space-y-0.5 my-1 pl-1">
          {listItems.map((item, i) => <li key={i}>{parseInline(item)}</li>)}
        </ul>
      );
      listItems = [];
    }
  };

  const parseInline = (str) => {
    // bold **text** and *text*
    const parts = str.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === '' || trimmed === '---' || trimmed === '***') {
      flushList();
      if (trimmed === '---' || trimmed === '***') {
        elements.push(<hr key={key++} className="border-[#c8e6c9] my-2" />);
      } else {
        elements.push(<div key={key++} className="h-1" />);
      }
      continue;
    }

    if (/^###\s/.test(trimmed)) {
      flushList();
      elements.push(<p key={key++} className="font-bold text-brand-forest text-[11px] mt-2 mb-0.5">{parseInline(trimmed.slice(4))}</p>);
      continue;
    }
    if (/^##\s/.test(trimmed)) {
      flushList();
      elements.push(<p key={key++} className="font-bold text-brand-forest text-[12px] mt-2 mb-0.5">{parseInline(trimmed.slice(3))}</p>);
      continue;
    }
    if (/^#\s/.test(trimmed)) {
      flushList();
      elements.push(<p key={key++} className="font-bold text-brand-forest text-[13px] mt-2 mb-0.5">{parseInline(trimmed.slice(2))}</p>);
      continue;
    }

    if (/^[-*]\s/.test(trimmed)) {
      listItems.push(trimmed.slice(2));
      continue;
    }
    if (/^\d+\.\s/.test(trimmed)) {
      listItems.push(trimmed.replace(/^\d+\.\s/, ''));
      continue;
    }

    flushList();
    elements.push(<p key={key++} className="leading-relaxed">{parseInline(trimmed)}</p>);
  }

  flushList();
  return <div className="space-y-0.5 text-[11px]">{elements}</div>;
}

export function AIAssistant({ aiAssistantHook }) {
  const { language, changeLanguage, messages, sendMessage, clearChat } = aiAssistantHook;
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  const languagesList = ['English', 'Hindi', 'Marathi', 'Telugu', 'Tamil', 'Kannada'];

  // Quick action suggestion chips for high usability
  const quickPrompts = {
    English: [
      { text: 'Soil Suitability Advice', query: 'Tell me about crop suitability for my soil type.' },
      { text: 'Organic Pest Control', query: 'How do I control leaf pests organically?' },
      { text: 'Fertilizer Ratio', query: 'What is the recommended fertilizer dosage?' },
      { text: 'Rain Forecast Alert', query: 'Will it rain on my farm this week?' }
    ],
    Hindi: [
      { text: 'मिट्टी अनुकूलता सलाह', query: 'मेरी मिट्टी के लिए कौन सी फसलें उपयुक्त हैं?' },
      { text: 'जैविक कीट नियंत्रण', query: 'जैविक तरीके से कीट नियंत्रण कैसे करें?' },
      { text: 'खाद की मात्रा', query: 'यूरिया और सुपरफॉस्फेट डालने की क्या मात्रा है?' },
      { text: 'बारिश का अनुमान', query: 'क्या इस हफ्ते मेरे खेत में बारिश होगी?' }
    ],
    Marathi: [
      { text: 'मातीची सुपीकता सल्ला', query: 'माझ्या मातीसाठी कोणती पिके योग्य आहेत?' },
      { text: 'सेंद्रिय कीड नियंत्रण', query: 'सेंद्रिय पद्धतीने कीड नियंत्रण कसे करावे?' },
      { text: 'खताचे प्रमाण', query: 'युरिया आणि खतांचे योग्य प्रमाण काय असावे?' },
      { text: 'पाऊस हवामान अंदाज', query: 'या आठवड्यात माझ्या शेतात पाऊस पडेल का?' }
    ],
    Telugu: [
      { text: 'నేల అనుಕೂಲత సలహా', query: 'నా నేలకు ఏ పంటలు అనుಕೂಲವಾಗಿರುತ್ತವೆ?' },
      { text: 'సేంద్రీయ తెగుళ్ల నిವಾರಣ', query: 'సేంద్రీయ పద్ధತಿలో తెగుళ్లను ఎలా నిವಾರಿಸಾಲಿ?' },
      { text: 'ఎరువుల మోతాదు', query: 'యూరియా మరియు ఎరువుల మోತಾదు ఎంత ఉండాలి?' },
      { text: 'వర్షపాత సూచన', query: 'ఈ ವಾರ నా పొలంలో వర్షం పడుతుందా?' }
    ],
    Tamil: [
      { text: 'மண் பொருத்த ஆலோசனை', query: 'என் மண்ணிற்கு எந்த பயிர் ஏற்றது?' },
      { text: 'இயற்கை பூச்சி மேலாண்மை', query: 'இயற்கை முறையில் பூச்சிகளை எவ்வாறு கட்டுப்படுத்துவது?' },
      { text: 'உர அளவு', query: 'பயிருக்கு பரிந்துரைக்கப்படும் உர அளவு என்ன?' },
      { text: 'மழை முன்னறிவிப்பு', query: 'இந்த வாரம் என் பண்ணையில் மழை பெய்யுமா?' }
    ],
    Kannada: [
      { text: 'ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ ಸಲಹೆ', query: 'ನನ್ನ ಮಣ್ಣಿಗೆ ಯಾವ ಬೆಳೆಗಳು ಸೂಕ್ತವಾಗಿವೆ?' },
      { text: 'ಸಾವಯವ ಕೀಟ ನಿಯಂತ್ರಣ', query: 'ಸಾವಯವ ಕೀಟ ನಿಯಂತ್ರಣ ಹೇಗೆ ಮಾಡುವುದು?' },
      { text: 'ಗೊಬ್ಬರದ ಪ್ರಮಾಣ', query: 'ಶಿಫಾರಸು ಮಾಡಲಾದ ಗೊಬ್ಬರದ ಡೋಸೇಜ್ ಏನು?' },
      { text: 'ಮಳೆಯ ಮುನ್ಸೂಚನೆ', query: 'ಈ ವಾರ ನನ್ನ ಜಮೀನಿನಲ್ಲಿ ಮಳೆಯಾಗಲಿದೆಯೇ?' }
    ]
  };

  const activeChips = quickPrompts[language] || quickPrompts['English'];

  // Scroll to bottom of chat logs automatically on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText('');
  };

  const handleQuickPromptClick = (queryText) => {
    sendMessage(queryText);
  };

  // Real Multilingual Web Speech-to-Text SpeechRecognition API
  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      // Fallback: Notify the user and auto-populate sample
      setIsListening(true);
      window.dispatchEvent(new CustomEvent('offline-data-saved', {
        detail: { message: 'Speech API not supported in browser, loading sample...' }
      }));
      
      setTimeout(() => {
        const voiceMocks = {
          English: 'How do I treat brown leaf spots in tomato?',
          Hindi: 'टमाटर के पत्तों पर भूरे धब्बे का इलाज कैसे करें?',
          Marathi: 'टोमॅटो पानावरील तपकिरी डाग कसे बरे करावे?',
          Telugu: 'టమోటా ఆకులపై గోధుమ రంగు మచ్చలను ఎలా నివారించాలి?',
          Tamil: 'தக்காளி இலைகளில் பழுப்பு புள்ளிகளை எவ்வாறு குணப்படுத்துவது?',
          Kannada: 'ಟೊಮೆಟೊ ಎಲೆಗಳ ಮೇಲಿನ ಕಂದು ಕಲೆಗಳನ್ನು ಹೇಗೆ ಗುಣಪಡಿಸುವುದು?'
        };

        const capturedQuery = voiceMocks[language] || voiceMocks['English'];
        setInputText(capturedQuery);
        setIsListening(false);
      }, 1500);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      
      // Select appropriate Speech locale code based on farmer's active language!
      const langCodes = {
        English: 'en-IN',
        Hindi: 'hi-IN',
        Marathi: 'mr-IN',
        Telugu: 'te-IN',
        Tamil: 'ta-IN',
        Kannada: 'kn-IN'
      };
      
      recognition.lang = langCodes[language] || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText(transcript);
          window.dispatchEvent(new CustomEvent('offline-data-saved', {
            detail: { message: 'Voice query captured successfully!' }
          }));
        }
      };

      recognition.onerror = (err) => {
        console.warn("SpeechRecognition error:", err);
        setIsListening(false);
        window.dispatchEvent(new CustomEvent('offline-data-saved', {
          detail: { message: 'Voice recognition failed. Check permissions.' }
        }));
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (error) {
      console.error("Failed to start SpeechRecognition:", error);
      setIsListening(false);
    }
  };

  return (
    <div className="bg-brand-cream border border-gray-200 rounded-xl p-5 shadow-sm space-y-4 max-w-md mx-auto">
      {/* AI Assistant Header with Language dropdown switcher */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-brand-forest text-white rounded-lg">
            <Bot size={20} className="animate-bounce" style={{ animationDuration: '4s' }} />
          </div>
          <div>
            <h3 className="font-bold text-brand-forest text-base flex items-center gap-1">
              KrishiMitra AI Assistant
            </h3>
            <p className="text-[10px] text-gray-500 font-semibold">100% Offline Farming Expert</p>
          </div>
        </div>

        {/* Multilingual Selector */}
        <div className="flex items-center gap-1.5">
          <Languages size={16} className="text-brand-leaf" />
          <select
            className="min-h-[36px] px-2 py-1.5 border border-gray-300 rounded-lg text-xs font-bold text-brand-dark bg-white focus:ring-brand-leaf"
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
          >
            {languagesList.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat messages viewport */}
      <div className="h-96 overflow-y-auto border border-gray-200 rounded-xl p-3 bg-white scrollbar-thin flex flex-col gap-3">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 w-full ${isBot ? 'justify-start' : 'justify-end'}`}
            >
              {/* Bot avatar on left */}
              {isBot && (
                <div className="p-1.5 rounded-full text-white shrink-0 self-start mt-1 bg-brand-forest">
                  <Bot size={13} />
                </div>
              )}

              {/* Bubble */}
              <div className={`max-w-[76%] px-3.5 py-2.5 leading-relaxed ${
                isBot
                  ? 'bg-[#edf7ed] border border-[#c8e6c9] rounded-2xl rounded-tl-none text-brand-dark'
                  : 'bg-brand-forest text-white rounded-2xl rounded-tr-none font-semibold text-xs'
              }`}>
                {isBot ? renderMarkdown(msg.text) : <p className="whitespace-pre-wrap break-words text-xs">{msg.text}</p>}
                <span className={`block text-[8px] mt-1.5 font-mono ${isBot ? 'text-gray-400 text-right' : 'text-white/60 text-right'}`}>
                  {msg.time}
                </span>
              </div>

              {/* User avatar on right */}
              {!isBot && (
                <div className="p-1.5 rounded-full text-white shrink-0 bg-brand-clay">
                  <User size={13} />
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick click suggestion prompts */}
      <div>
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
          <Sparkles size={12} className="text-brand-clay fill-brand-clay" /> Fast tap farming questions:
        </span>
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {activeChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              className="flex-shrink-0 min-h-[34px] px-3.5 py-1.5 bg-gray-50 border border-gray-200 hover:border-brand-leaf/40 rounded-full text-[10px] font-bold text-brand-forest transition active:scale-95"
              onClick={() => handleQuickPromptClick(chip.query)}
            >
              {chip.text}
            </button>
          ))}
        </div>
      </div>

      {/* Input row featuring mock voice microphone */}
      <div className="flex gap-2 items-center">
        {/* Voice recording button */}
        <button
          type="button"
          onClick={toggleVoiceInput}
          className={`p-3 rounded-lg border-2 flex items-center justify-center min-h-[48px] min-w-[48px] transition active:scale-95 ${
            isListening 
              ? 'bg-red-100 text-red-600 border-red-500 animate-pulse' 
              : 'bg-white text-brand-leaf border-gray-300 hover:border-brand-leaf'
          }`}
          title="Voice-to-Text Input (Speak in your language)"
          disabled={isListening}
        >
          <Mic className="h-5 w-5" />
        </button>

        {/* Text Input area */}
        <div className="flex-1 relative">
          <input
            type="text"
            className="w-full min-h-[48px] pl-4 pr-10 py-3 border-2 border-gray-300 rounded-lg text-xs font-semibold text-brand-dark bg-white focus:outline-none focus:ring-2 focus:ring-brand-leaf"
            placeholder={isListening ? "Listening to your voice..." : "Type query or tap mic..."}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isListening}
          />
          {inputText && (
            <button
              type="button"
              onClick={handleSend}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-leaf hover:text-brand-forest transition"
            >
              <Send size={16} />
            </button>
          )}
        </div>

        {/* Clear chat logs button */}
        <button
          type="button"
          onClick={clearChat}
          className="p-3 rounded-lg border border-gray-300 text-gray-500 hover:text-red-600 bg-white hover:bg-red-50 min-h-[48px] min-w-[48px] flex items-center justify-center transition active:scale-95"
          title="Clear all chat records"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
