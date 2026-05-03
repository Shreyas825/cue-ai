import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, X, Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const OFFLINE_BRAIN = {
  // SPECIFIC FEVERS
  "high fever forehead": "Apply cold water compresses to forehead and armpits. Monitor temperature every 2 hours.",
  "fever shivering": "MALARIA. If you have chills and sweating, get a blood test immediately. Keep hydrated.",
  "fever joint pain": "DENGUE. Avoid aspirin/ibuprofen. Drink plenty of fluids and monitor platelet count.",
  "fever headache body ache": "VIRAL FEVER. Rest, drink ORS or coconut water, and take paracetamol if over 101F.",
  "fever continuous": "TYPHOID. Check for stomach pain or loss of appetite. Seek a Widal test and rest.",
  
  // DIABETES & SUGAR
  "sugar low feeling shaky": "Eat 2-3 pieces of candy or a toffee immediately. Recheck in 15 minutes.",
  "sugar high blurred vision": "Drink water and avoid all sugar/carbs. If confused, seek emergency care.",
  "low sugar": "Eat a piece of candy, a toffee, or drink fruit juice immediately.",

  // SPECIFIC EMERGENCIES
  "chest pressure left arm": "HEART ATTACK. Sit down, take an aspirin, and call 112 immediately. Do not walk.",
  "one side face drooping": "STROKE. Check if they can smile or raise both arms. Call 112 immediately. Time is critical.",
  "asthma can't breathe": "Help them sit upright and use their rescue inhaler (blue). Loosen tight clothing.",
  "seizure shaking": "EPILEPSY. Do not restrain them. Put something soft under their head. Move sharp objects.",
  "bee sting swelling": "Remove stinger with a card, apply ice, and watch for difficulty breathing (allergy).",
  "dog bite": "Wash wound with soap and water for 15 mins. Get a Rabies vaccine within 24 hours.",

  // FEW-SHOT & HINGLISH EXAMPLES
  "dad collapsed": "MEDICAL. Is he breathing? Start CPR now if not. Call 112.",
  "mera dad gir gaya": "MEDICAL. Kya woh saans le raha hai? HAAN ya NAHI. Turant CPR shuru karo.",
  "cbi officer": "SCAM. This is a fraud. Hang up immediately. Call 1930.",
  "fake police": "SCAM. Digital arrest scam detected. HANG UP NOW. Report at cybercrime.gov.in",
  "flight cancel": "TRAVEL. Demand full refund or free rebooking. Airline counter pe jao abhi.",
  "upi scam": "SCAM. Freeze UPI now. Call bank fraud line. Complaint at 1930 within 24 hours.",
  "itr deadline": "GOVERNMENT. incometax.gov.in kholo. PAN login karo. Submit ITR-1 now.",
  "shared otp": "SCAM. Freeze UPI now. Call bank fraud line. File complaint at 1930.",
  "train miss": "TRAVEL. IRCTC app mein TDR file karo abhi. Call 139 for help.",
  "dl expire": "GOVERNMENT. parivahan.gov.in pe online renewal karo. Fine: Rs 500-5000.",
  "aadhaar pan link": "GOVERNMENT. incometax.gov.in pe e-Filing portal mein link option dhundo.",
  "bank details on call": "SCAM. NEVER share details. Hang up immediately. Call 1930.",

  // GENERAL
  "fire": "Stay low to avoid smoke. Exit via stairs only. Do not use elevator.",
  "default": "Stay calm. If medical, check pulse/breathing. Move to a safe public area if threatened."
};

export default function ChatBot({ profile, onExit }) {

  const [messages, setMessages] = useState([
    { role: 'bot', text: `Hello ${profile?.name || ''}, I'm CUE.AI. How can I help you today?` }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    // PROACTIVE OFFLINE CHECK
    if (!navigator.onLine) {
      handleOffline(userMsg);
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, profile })
      });
      
      if (!response.ok) throw new Error("Offline");
      
      const data = await response.json();
      
      if (data.response === "OFFLINE_ERROR") {
        throw new Error("AI Offline");
      }

      setMessages(prev => [...prev, { role: 'bot', text: data.response }]);
    } catch (err) {
      handleOffline(userMsg);
    } finally {
      setIsTyping(false);
    }
  };

  const handleOffline = (userMsg) => {
    const lowerMsg = userMsg.toLowerCase();
    let fallbackText = OFFLINE_BRAIN.default;
    
    for (const [key, value] of Object.entries(OFFLINE_BRAIN)) {
      if (lowerMsg.includes(key)) {
        fallbackText = value;
        break;
      }
    }
    
    setMessages(prev => [...prev, { 
      role: 'bot', 
      text: fallbackText 
    }]);
  };

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-IN'; // Indian English by default

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      
      setInput(transcript);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl overflow-hidden">
      <div className="bg-cue-primary p-4 text-white flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="font-bold">CUE.AI Assistant</h2>
            <p className="text-xs text-blue-100">Always here for you</p>
          </div>
        </div>
        <button onClick={onExit} className="p-2 hover:bg-white/10 rounded-full">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-3 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-cue-accent text-white rounded-tr-none' 
                : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100 absolute bottom-0 left-0 right-0">
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isListening ? "Listening..." : "Type your worry..."}
            className="flex-1 p-3 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-cue-accent/50 w-full"
          />

          <button 
            onClick={toggleListening}
            className={`p-3 rounded-full transition-colors flex-shrink-0 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          
          <button 
            onClick={handleSend}
            disabled={!input.trim()}
            className={`p-3 rounded-full transition-transform flex-shrink-0 ${input.trim() ? 'bg-cue-accent text-white hover:scale-105 active:scale-95' : 'bg-gray-300 text-gray-500'}`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
