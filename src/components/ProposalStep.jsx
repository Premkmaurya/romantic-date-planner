import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

export default function ProposalStep({ name, handleProposalAccept, noClickCount = 0, handleNoClick, tooltipText }) {
  const trimmedName = (name || "Anibal").trim() || "Anibal";
  const displayName = trimmedName.charAt(0).toUpperCase() + trimmedName.slice(1);
  const yesFontSize = Math.min(16 + noClickCount * 4, 42);
  const yesPaddingY = Math.min(16 + noClickCount * 3.5, 34);
  const yesPaddingX = Math.min(40 + noClickCount * 7, 72);
  const yesIconSize = Math.min(18 + noClickCount * 3, 38);
  const noScale = Math.max(0.2, Math.pow(0.82, noClickCount));

  return (
    <motion.div
      key="step1"
      initial={{ opacity: 0, scale: 0.9, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -15 }}
      transition={{ type: "spring", stiffness: 100, damping: 15 }}
      className="w-full max-w-md glass-card rounded-3xl p-8 text-center relative"
    >
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-400 via-pink-500 to-purple-500 rounded-t-3xl" />

      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="mx-auto w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-950/20 flex items-center justify-center mb-6 border border-rose-100/50 dark:border-rose-950/40"
      >
        <Heart className="text-rose-500 fill-rose-500" size={42} />
      </motion.div>

      <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-gray-900 dark:text-white mb-3 tracking-wide leading-tight">
        Will you ready to travel the world with me, {displayName}? ❤️
      </h1>
      <p className="text-gray-600 dark:text-gray-400 font-medium mb-8">
        I have something special planned for us.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 relative min-h-[60px]">
        <motion.button
          onClick={handleProposalAccept}
          animate={{
            fontSize: `${yesFontSize}px`,
            paddingTop: `${yesPaddingY}px`,
            paddingBottom: `${yesPaddingY}px`,
            paddingLeft: `${yesPaddingX}px`,
            paddingRight: `${yesPaddingX}px`,
          }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="max-w-full rounded-full font-bold text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 shadow-lg shadow-rose-500/20 hover:shadow-xl transition-[background-color,box-shadow,color] duration-300 cursor-pointer flex items-center justify-center gap-2 group whitespace-nowrap"
        >
          <Heart
            size={yesIconSize}
            className="fill-current group-hover:scale-125 transition-all duration-300 shrink-0"
          />
          <span>Yes ❤️</span>
        </motion.button>

        <motion.button
          onClick={handleNoClick}
          animate={{ scale: noScale }}
          whileTap={{ scale: noScale * 0.92 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="px-10 py-4 rounded-full font-bold border border-gray-300 dark:border-gray-700 bg-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none cursor-pointer whitespace-nowrap text-base transition-colors duration-200 origin-center"
        >
          No 😅
        </motion.button>
      </div>

      {tooltipText && (
        <motion.p
          key={noClickCount}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 text-sm font-semibold text-rose-500 dark:text-rose-400"
        >
          {tooltipText}
        </motion.p>
      )}
    </motion.div>
  );
}
