import React from 'react';
import { CheckCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AadhaarScanner({ data, loading, onConfirm }) {
  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-6">
        <Loader2 size={64} className="animate-spin text-cue-accent" />
        <p className="text-xl font-medium text-gray-600">Reading your Aadhaar...</p>
      </div>
    );
  }

  // Safety check for data
  const safeData = data || {};

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <div className="text-center mb-8">
        <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">Details Found</h2>
        <p className="text-gray-500">Please confirm if these are correct</p>
      </div>

      <div className="calm-card space-y-4 mb-8">
        <div>
          <label className="text-xs text-gray-400 uppercase font-bold">Name</label>
          <p className="text-lg font-semibold">{safeData?.name || 'Not found'}</p>
        </div>
        <div>
          <label className="text-xs text-gray-400 uppercase font-bold">Father's Name</label>
          <p className="text-lg font-semibold">{safeData?.father_name || 'Not found'}</p>
        </div>
        <div>
          <label className="text-xs text-gray-400 uppercase font-bold">Aadhaar Number</label>
          <p className="text-lg font-semibold">{safeData?.aadhaar_number || 'XXXX XXXX XXXX'}</p>
        </div>
        <div>
          <label className="text-xs text-gray-400 uppercase font-bold">Phone Number</label>
          <p className="text-lg font-semibold">{safeData?.phone_number || 'Not found'}</p>
        </div>
        <div>
          <label className="text-xs text-gray-400 uppercase font-bold">Date of Birth</label>
          <p className="text-lg font-semibold">{safeData?.dob || '--/--/----'}</p>
        </div>
        <div>
          <label className="text-xs text-gray-400 uppercase font-bold">Address</label>
          <p className="text-sm text-gray-600 leading-relaxed">{safeData?.address || 'Address hidden'}</p>
        </div>
      </div>

      <button onClick={onConfirm} className="action-button">
        Confirm Details
      </button>
    </div>
  );
}
