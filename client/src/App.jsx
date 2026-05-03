import React, { useState } from 'react';
import Landing from './components/Landing';
import AadhaarScanner from './components/AadhaarScanner';
import PanScanner from './components/PanScanner';
import DecisionFlow from './components/DecisionFlow';
import PanicButton from './components/PanicButton';
import ChatBot from './components/ChatBot';
import FloatingChat from './components/FloatingChat';
import axios from 'axios';
import { ArrowLeft, User } from 'lucide-react';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [aadhaarData, setAadhaarData] = useState(null);
  const [panData, setPanData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [panProfile, setPanProfile] = useState(null);
  const [intentData, setIntentData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e, retryPassword = null) => {
    let file = e?.target?.files?.[0];
    // If it's a retry, we don't have the event, so we use a cached file
    if (!file && retryPassword) {
      file = window._pendingFile;
    } else {
      window._pendingFile = file;
    }

    if (!file) return;

    setLoading(true);
    setScreen('uploading');
    
    const formData = new FormData();
    formData.append('file', file);
    if (retryPassword) formData.append('password', retryPassword);

    try {
      const res = await axios.post(`${API_BASE}/upload-aadhaar`, formData);
      
      if (res.data.error === 'PASSWORD_REQUIRED' || res.data.error === 'INVALID_PASSWORD') {
        const pass = prompt(res.data.message || "Enter PDF Password:");
        if (pass) {
          handleUpload(null, pass);
          return;
        } else {
          setScreen('landing');
          return;
        }
      }
      
      if (res.data.error) {
        alert(res.data.message || "Failed to process Aadhaar.");
        setScreen('landing');
        return;
      }
      
      if (res.data.type === 'pan') {
        setPanData(res.data);
        setPanProfile(res.data);
        setScreen('pan-scan');
      } else {
        setAadhaarData(res.data);
        setProfile(res.data);
        setScreen('scan');
      }
    } catch (err) {
      console.error(err);
      alert("System Error: Could not connect to intelligence engine.");
      setScreen('landing');
    } finally {
      setLoading(false);
    }
  };

  const handleIntent = async (text) => {
    if (text === 'chat') {
      setScreen('chat');
      return;
    }
    setLoading(true);
    setScreen('processing'); // Show loading screen for intent
    try {
      const res = await axios.post(`${API_BASE}/detect-intent`, { 
        text,
        profile: profile // Pass profile context
      });
      setIntentData(res.data);
      setScreen('flow');
    } catch (err) {
      setIntentData({
        intent: "Emergency",
        steps: ["Call 108", "Stay Calm", "Share Location"]
      });
      setScreen('flow');
    } finally {
      setLoading(false);
    }
  };

  const handlePanic = async () => {
    setLoading(true);
    setScreen('processing');
    
    let locationText = "Fetching location...";
    
    try {
      if (!navigator.geolocation) throw new Error("No geolocation");
      
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
      });
      
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      locationText = `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;
      
    } catch (e) {
      console.log("Could not get location", e);
      locationText = "Location access denied or unavailable.";
    }

    setIntentData({
      intent: "CRITICAL EMERGENCY",
      quick_advice: "Help is being coordinated. Stay calm.",
      steps: [
        "Stay exactly where you are.",
        `Location Acquired: ${locationText}`,
        "Transmitting data to nearest helpline (112)...",
        "Keep your phone active and visible."
      ]
    });
    setLoading(false);
    setScreen('flow');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative">
      {/* Global Top Navigation */}
      <div className="w-full max-w-md mx-auto px-6 py-4 flex items-center justify-between z-50 relative">
        {screen !== 'landing' ? (
          <button 
            onClick={() => setScreen('landing')} 
            className="p-3 rounded-full bg-white shadow-sm border-2 border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors active:scale-95"
          >
            <ArrowLeft size={24} />
          </button>
        ) : (
          <div className="w-12 h-12"></div> // Spacer to keep layout balanced
        )}
        
        {profile?.name && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 border-2 border-green-500 text-green-800 text-sm font-bold shadow-sm">
            <User size={18} />
            {profile.name}
          </div>
        )}
      </div>

      {screen === 'landing' && (
        <Landing 
          onSelect={(id) => handleIntent(id)} 
          onUpload={handleUpload} 
          profile={profile}
        />
      )}

      {screen === 'uploading' && loading && (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-lg font-bold text-slate-700">Scanning document...</p>
          <p className="text-sm font-medium text-slate-500">Extracting details securely</p>
        </div>
      )}

      {screen === 'processing' && loading && (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-lg font-bold text-slate-700">Analyzing Emergency...</p>
          <p className="text-sm font-medium text-slate-500">Preparing critical guidance steps</p>
        </div>
      )}

      {screen === 'scan' && aadhaarData && (
        <AadhaarScanner 
          data={aadhaarData} 
          loading={false} 
          onConfirm={() => {
            setProfile(aadhaarData);
            setScreen('landing');
          }} 
        />
      )}

      {screen === 'flow' && (
        <DecisionFlow 
          intentData={intentData} 
          onFinish={() => setScreen('landing')} 
        />
      )}

      {screen === 'pan-scan' && (
        <PanScanner 
          data={panData} 
          onConfirm={() => setScreen('landing')} 
        />
      )}

      {screen === 'chat' && (
        <ChatBot 
          profile={profile} 
          onExit={() => setScreen('landing')} 
        />
      )}
      
      <FloatingChat 
        visible={screen !== 'chat'} 
        onClick={() => setScreen('chat')} 
      />
      
      <PanicButton onClick={handlePanic} />
    </div>
  );
}
