import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Check, Image as ImageIcon } from 'lucide-react';
import { AssetType, UploadedAsset } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface AssetUploaderProps {
  type: AssetType;
  label: string;
  asset?: UploadedAsset;
  onUpload: (type: AssetType, file: File) => void;
  onRemove: (type: AssetType) => void;
  required?: boolean;
}

export const AssetUploader: React.FC<AssetUploaderProps> = ({
  type,
  label,
  asset,
  onUpload,
  onRemove,
  required
}) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(type, acceptedFiles[0]);
    }
  }, [type, onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/png': [],
      'image/jpeg': [],
      'image/jpg': [],
    },
    maxFiles: 1,
    multiple: false
  });

  return (
    <div className="group relative flex flex-col h-full">
      <AnimatePresence mode="wait">
        {!asset ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            {...getRootProps()}
            className={cn(
              "relative flex-1 min-h-[160px] rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-4 p-4",
              "bg-white dark:bg-stone-900 shadow-sm hover:shadow-md",
              isDragActive 
                ? "border-emerald-400 bg-emerald-50/30 dark:bg-emerald-900/20 scale-[1.02]" 
                : "border-transparent dark:border-stone-800 hover:border-stone-200 dark:hover:border-stone-700",
              required && !asset && !isDragActive && "bg-white dark:bg-stone-900"
            )}
          >
            <input {...getInputProps()} />
            
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300",
              isDragActive 
                ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400" 
                : "bg-stone-50 text-stone-400 dark:bg-stone-800 dark:text-stone-500 group-hover:bg-stone-100 dark:group-hover:bg-stone-800 group-hover:text-stone-600 dark:group-hover:text-stone-400"
            )}>
              {isDragActive ? <Upload className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
            </div>
            
            <div className="text-center space-y-1">
              <p className={cn(
                "text-sm font-semibold transition-colors",
                required ? "text-stone-700 dark:text-stone-200" : "text-stone-500 dark:text-stone-400"
              )}>
                {label}
                {required && <span className="text-rose-400 ml-1" title="Required">•</span>}
              </p>
              <p className="text-[10px] text-stone-400 dark:text-stone-600 font-medium uppercase tracking-wide">
                {isDragActive ? "Drop File" : "Drag & Drop"}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative flex-1 min-h-[160px] rounded-3xl bg-white dark:bg-stone-900 shadow-sm border border-stone-100 dark:border-stone-800 overflow-hidden group/preview"
          >
            <div className="absolute top-3 right-3 z-10">
              <div className="bg-emerald-100/80 dark:bg-emerald-900/80 backdrop-blur-md text-emerald-700 dark:text-emerald-300 p-1.5 rounded-full shadow-sm">
                <Check className="w-3 h-3" />
              </div>
            </div>

            <img 
              src={asset.preview} 
              alt={label} 
              className="w-full h-full object-contain p-6 transition-transform duration-500 group-hover/preview:scale-105"
            />
            
            {/* Hover Actions */}
            <div className="absolute inset-0 bg-stone-900/0 group-hover/preview:bg-stone-900/10 dark:group-hover/preview:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover/preview:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(type);
                }}
                className="bg-white dark:bg-stone-800 text-rose-500 p-3 rounded-2xl shadow-lg hover:scale-110 transition-transform hover:bg-rose-50 dark:hover:bg-rose-900/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-0 inset-x-0 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-t border-stone-50 dark:border-stone-800 px-4 py-3">
              <p className="text-xs font-semibold text-stone-700 dark:text-stone-200 truncate">
                {label}
              </p>
              <p className="text-[10px] text-stone-400 dark:text-stone-500 truncate mt-0.5">
                {asset.file.name}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
