import React from 'react';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PanicButton({ onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-12 left-6 w-16 h-16 bg-red-600 text-white rounded-full shadow-[0_0_20px_rgba(220,38,38,0.6)] flex items-center justify-center z-[100] border-4 border-white hover:bg-red-700 animate-pulse"
      title="CRITICAL EMERGENCY PANIC"
    >
      <AlertCircle size={32} />
    </motion.button>
  );
}
