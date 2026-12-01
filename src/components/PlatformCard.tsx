import React from 'react';
import { PlatformConfig } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

interface PlatformCardProps {
  platform: PlatformConfig;
  isSelected: boolean;
  onToggle: () => void;
}

export const PlatformCard: React.FC<PlatformCardProps> = ({
  platform,
  isSelected,
  onToggle
}) => {
  return (
    <motion.div
      onClick={onToggle}
      className={cn(
        "group cursor-pointer rounded-2xl p-4 transition-all duration-200 border select-none",
        isSelected 
          ? "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 shadow-sm" 
          : "bg-stone-50 dark:bg-stone-900 border-transparent opacity-60 hover:opacity-80"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "font-semibold text-sm truncate",
            isSelected ? "text-stone-800 dark:text-stone-200" : "text-stone-500 dark:text-stone-400"
          )}>
            {platform.name}
          </h3>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium bg-stone-100 dark:bg-stone-900 text-stone-500 dark:text-stone-400">
              {platform.width}×{platform.height}
            </span>
            {platform.fit === 'cover' && (
              <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
                Full Bleed
              </span>
            )}
            {platform.rules.exceptions && (
              <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
                Complex
              </span>
            )}
          </div>
        </div>

        {/* Toggle Switch */}
        <div className={cn(
          "w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out",
          isSelected ? "bg-stone-800 dark:bg-stone-200" : "bg-stone-200 dark:bg-stone-700"
        )}>
          <motion.div 
            className="w-4 h-4 bg-white dark:bg-stone-900 rounded-full shadow-sm"
            animate={{ x: isSelected ? 20 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </div>
      </div>
    </motion.div>
  );
};
