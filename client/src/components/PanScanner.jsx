import React from 'react';
import { CheckCircle, CreditCard, User, Calendar, Hash } from 'lucide-react';

export default function PanScanner({ data, onConfirm }) {
  if (!data) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">

        {/* Header */}
        <div className="p-6 text-white text-center" style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard size={32} />
          </div>
          <h2 className="text-2xl font-bold">PAN Card Scanned</h2>
          <p style={{ opacity: 0.85 }} className="text-sm mt-1">Permanent Account Number Details</p>
        </div>

        {/* Details */}
        <div className="p-8 space-y-6">
          <DataField icon={<User size={20} />} label="Full Name" value={data.name} />
          <DataField icon={<User size={20} />} label="Father's Name" value={data.father_name} />
          <DataField icon={<Calendar size={20} />} label="Date of Birth" value={data.dob} />
          <DataField icon={<Hash size={20} />} label="PAN Number" value={data.pan_number} />

          <button
            onClick={onConfirm}
            className="w-full py-4 text-white rounded-2xl font-bold flex items-center justify-center gap-3 mt-4"
            style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)', boxShadow: '0 8px 24px rgba(249,115,22,0.3)' }}
          >
            <CheckCircle size={24} />
            Confirm & Continue
          </button>
        </div>
      </div>
    </div>
  );
}

function DataField({ icon, label, value }) {
  const missing = !value || value === 'Not found';
  return (
    <div className="flex items-start gap-4 border-b border-gray-100 pb-4">
      <div className="mt-1" style={{ color: '#f97316' }}>{icon}</div>
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
        <p className={`text-lg font-bold ${missing ? 'text-red-400 italic' : 'text-gray-800'}`}>
          {missing ? 'Not found' : value}
        </p>
      </div>
    </div>
  );
}
