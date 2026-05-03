import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

export default function FloatingChat({ onClick, visible }) {
  const isDragging = useRef(false);

  if (!visible) return null;

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0.1}
      onDragStart={() => isDragging.current = true}
      onDragEnd={() => setTimeout(() => isDragging.current = false, 150)}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={(e) => {
        if (!isDragging.current) {
          onClick(e);
        }
      }}
      className="fixed bottom-6 right-6 z-[100] w-16 h-16 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center cursor-pointer border-4 border-white/50 shadow-blue-500/50 hover:bg-blue-700"
      title="Drag me around! Click to chat."
      style={{ touchAction: 'none' }} // Prevents scrolling while dragging on mobile
    >
      <MessageCircle size={32} className="text-white" />
      
      {/* Small notification dot */}
      <span className="absolute top-0 right-0 flex h-4 w-4">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
      </span>
    </motion.div>
  );
}
