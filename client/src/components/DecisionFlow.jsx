import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Check } from 'lucide-react';

export default function DecisionFlow({ intentData, onFinish }) {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = intentData.steps || ["Initial Step", "Next Step", "Final Action"];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-12">
        <span className="text-sm font-bold text-cue-accent uppercase tracking-widest">
          {intentData.intent || 'Guidance'}
        </span>
        <span className="text-sm text-gray-400">
          Step {currentStep + 1} of {steps.length}
        </span>
      </div>
      
      {intentData.quick_advice && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 font-medium italic"
        >
          "{intentData.quick_advice}"
        </motion.div>
      )}

      <div className="h-2 w-full bg-cue-calm rounded-full mb-12 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          className="h-full bg-cue-accent"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="min-h-[300px]"
        >
          <h2 className="text-4xl font-bold leading-tight mb-6">
            {steps[currentStep]}
          </h2>
          <p className="text-xl text-gray-500 mb-12">
            Suggested next step.
          </p>
        </motion.div>
      </AnimatePresence>

      <button onClick={handleNext} className="action-button flex items-center justify-center gap-2">
        {currentStep === steps.length - 1 ? (
          <>Done <Check size={24} /></>
        ) : (
          <>Next <ChevronRight size={24} /></>
        )}
      </button>
    </div>
  );
}
