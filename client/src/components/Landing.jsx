import React from 'react';
import { Shield, Activity, Landmark, Plane, MessageSquare, Camera, CreditCard, HeartPulse } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORIES = [
  { id: 'medical', icon: Activity, label: 'Medical Emergency', color: 'text-white', bg: 'bg-rose-500 hover:bg-rose-600', borderColor: 'border-rose-700' },
  { id: 'government', icon: Shield, label: 'Govt Documents', color: 'text-white', bg: 'bg-blue-500 hover:bg-blue-600', borderColor: 'border-blue-700' },
  { id: 'financial', icon: Landmark, label: 'Money Issues', color: 'text-white', bg: 'bg-emerald-500 hover:bg-emerald-600', borderColor: 'border-emerald-700' },
  { id: 'travel', icon: Plane, label: 'Travel Help', color: 'text-white', bg: 'bg-indigo-500 hover:bg-indigo-600', borderColor: 'border-indigo-700' },
];

export default function Landing({ onSelect, onUpload, profile }) {
  const profileName = profile?.name;

  return (
    <div className="max-w-md mx-auto px-6 py-10 flex flex-col items-center">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10 w-full"
      >
        <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-full shadow-inner mb-4">
          <HeartPulse className="text-blue-600" size={40} />
        </div>
        <h1 className="text-5xl font-extrabold text-blue-900 mb-2 tracking-tight">
          CUE.AI
        </h1>
        <p className="text-slate-600 font-bold text-lg">
          Calm Intelligence for Critical Decisions
        </p>
      </motion.div>

      <div className="w-full mb-8">
        <h2 className="text-lg font-bold text-slate-700 mb-4 px-2">What is your emergency?</h2>
        <div className="grid grid-cols-2 gap-4">
          {CATEGORIES.map((cat, idx) => (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(cat.id)}
              className={`rounded-2xl p-6 flex flex-col items-center justify-center gap-3 shadow-md border-b-4 transition-colors ${cat.bg} ${cat.borderColor}`}
            >
              <cat.icon size={42} className={cat.color} />
              <span className={`font-bold text-center leading-tight ${cat.color}`}>{cat.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="w-full space-y-4">
        <div className="w-full h-px bg-slate-300 my-4"></div>
        <h2 className="text-lg font-bold text-slate-700 px-2">Other Services</h2>

        <label className="secondary-button cursor-pointer">
          <Camera size={26} className="text-blue-600" />
          <span>Upload Aadhaar Card</span>
          <input type="file" className="hidden" accept="image/*,.pdf" onChange={onUpload} />
        </label>

        <label className="secondary-button cursor-pointer border-orange-300 hover:border-orange-500 hover:bg-orange-50">
          <CreditCard size={26} className="text-orange-600" />
          <span className="text-orange-900">Upload PAN Card</span>
          <input type="file" className="hidden" accept="image/*" onChange={onUpload} />
        </label>

        <button onClick={() => onSelect('chat')} className="action-button mt-6 flex items-center justify-center gap-3">
          <MessageSquare size={28} />
          Talk to Assistant Now
        </button>
      </div>
    </div>
  );
}
