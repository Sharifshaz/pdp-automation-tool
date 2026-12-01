import React, { useState, useEffect } from 'react';
import { AssetType, UploadedAsset, PlatformId, ProcessingStatus } from './types';
import { PLATFORMS, getFilename } from './lib/platforms';
import { loadImage, processImage } from './lib/image-processor';
import { AssetUploader } from './components/AssetUploader';
import { PlatformCard } from './components/PlatformCard';
import { Button } from './components/ui/Button';
import { Package, Sparkles, Moon, Sun, CheckCircle2, Loader2, Download } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const ASSET_CONFIG: { type: AssetType; label: string; required?: boolean }[] = [
  { type: 'hero', label: 'Hero Image', required: false },
  { type: 'fop', label: 'Front of Pack', required: true },
  { type: 'bop', label: 'Back of Pack', required: true },
  { type: 'side', label: 'BOP 2 (Side)', required: false },
  { type: 'lifestyle', label: 'Lifestyle 1', required: false },
  { type: 'lifestyle2', label: 'Lifestyle 2', required: false },
  { type: 'lifestyle3', label: 'Lifestyle 3', required: false },
  { type: 'nutrition', label: 'Nutrition Table', required: true },
  { type: 'ingredients', label: 'Ingredients', required: true },
  { type: 'fssai', label: 'FSSAI Logo', required: true },
  { type: 'ean', label: 'EAN / Barcode', required: true },
  { type: 'marketing', label: 'Manufacturer', required: true },
];

// --- Extracted Components to prevent re-render flickering ---

const ProcessingState = ({ status }: { status: ProcessingStatus }) => (
  <motion.div 
    key="processing"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="bg-white dark:bg-stone-900 rounded-2xl p-5 shadow-lg shadow-stone-200/50 border border-stone-100 dark:border-stone-800"
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
        Processing
      </span>
      <span className="text-xs font-mono text-stone-400">{status.progress}%</span>
    </div>
    <div className="h-1.5 w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
      <motion.div 
        className="h-full bg-stone-800 dark:bg-stone-200"
        initial={{ width: 0 }}
        animate={{ width: `${status.progress}%` }}
        transition={{ type: "spring", stiffness: 50, damping: 15 }}
      />
    </div>
    <p className="text-xs text-stone-400 mt-2 truncate">{status.currentTask}</p>
  </motion.div>
);

const SuccessState = ({ onReset, onDownload, productName, onProductNameChange }: {
  onReset: () => void;
  onDownload: () => void;
  productName: string;
  onProductNameChange: (value: string) => void;
}) => (
  <motion.div 
    key="success"
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-5 border border-emerald-100 dark:border-emerald-900/30 text-center"
  >
    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-800 text-emerald-600 dark:text-emerald-200 rounded-full flex items-center justify-center mx-auto mb-3">
      <CheckCircle2 className="w-5 h-5" />
    </div>
    <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Assets Ready!</h3>
    <p className="text-xs text-emerald-600/80 dark:text-emerald-400 mb-4">All images verified &gt; 100KB.</p>
    
    <div className="space-y-2">
      <label className="block text-left text-xs font-medium">
        Product name (optional)
        <input
          type="text"
          value={productName}
          onChange={event => onProductNameChange(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
        />
      </label>
      <Button 
        onClick={onDownload} 
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200/50 dark:shadow-emerald-900/20 border-none"
      >
        <Download className="w-4 h-4 mr-2" />
        Download ZIP
      </Button>
      <Button 
        onClick={onReset} 
        variant="ghost" 
        className="w-full h-9 text-xs text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
      >
        Start Over
      </Button>
    </div>
  </motion.div>
);

const ProgressIndicator = ({ missingCount, isReady }: { missingCount: number, isReady: boolean }) => (
  <div className="bg-stone-50 dark:bg-stone-900 rounded-xl p-4 border border-stone-100 dark:border-stone-800">
    <div className="flex justify-between text-xs mb-1">
      <span className="text-stone-500 dark:text-stone-400">Required Assets</span>
      <span className={cn("font-medium", isReady ? "text-emerald-600" : "text-rose-500")}>
        {ASSET_CONFIG.filter(c => c.required).length - missingCount} / {ASSET_CONFIG.filter(c => c.required).length}
      </span>
    </div>
    <div className="h-1 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
      <div 
        className={cn("h-full transition-all duration-500", isReady ? "bg-emerald-500" : "bg-stone-400")}
        style={{ width: `${((ASSET_CONFIG.filter(c => c.required).length - missingCount) / ASSET_CONFIG.filter(c => c.required).length) * 100}%` }}
      />
    </div>
  </div>
);

const GenerateButton = ({ isReady, onClick, className }: { isReady: boolean, onClick: () => void, className?: string }) => (
  <Button 
    onClick={onClick} 
    className={cn("w-full py-6 text-base shadow-xl shadow-stone-300/50 dark:shadow-black/30", className)}
    disabled={!isReady}
  >
    {isReady ? (
      <>
        <Sparkles className="w-4 h-4 mr-2" />
        Generate PDP Assets
      </>
    ) : (
      <span className="text-stone-400">Add missing assets...</span>
    )}
  </Button>
);

// --- Main App Component ---

function App() {
  const [assets, setAssets] = useState<Partial<Record<AssetType, UploadedAsset>>>({});
  const [selectedPlatforms, setSelectedPlatforms] = useState<Record<PlatformId, boolean>>({
    amazon: true,
    flipkart: true,
    bigbasket: true,
    blinkit: true,
    swiggy: true,
    zepto: true,
    jiomart: true,
  });
  
  const [isDark, setIsDark] = useState(false);
  const [generatedZip, setGeneratedZip] = useState<Blob | null>(null);
  const [productName, setProductName] = useState('');
  const [status, setStatus] = useState<ProcessingStatus>({
    isProcessing: false,
    progress: 0,
    currentTask: '',
    completed: false
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const handleUpload = (type: AssetType, file: File) => {
    const preview = URL.createObjectURL(file);
    setAssets(prev => ({
      ...prev,
      [type]: { file, preview, type, id: Math.random().toString() }
    }));
  };

  const handleRemove = (type: AssetType) => {
    setAssets(prev => {
      const next = { ...prev };
      delete next[type];
      return next;
    });
  };

  const togglePlatform = (id: PlatformId) => {
    setSelectedPlatforms(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const validate = () => {
    const missing = ASSET_CONFIG.filter(c => c.required && !assets[c.type]);
    if (missing.length > 0) {
      return false;
    }
    return true;
  };

  const generateImages = async () => {
    if (!validate()) return;

    setStatus({ isProcessing: true, progress: 0, currentTask: 'Initializing...', completed: false });
    setGeneratedZip(null);
    const zip = new JSZip();

    try {
      const activePlatforms = Object.entries(selectedPlatforms)
        .filter(([_, active]) => active)
        .map(([id]) => PLATFORMS[id]);

      const totalTasks = activePlatforms.length * Object.keys(assets).length;
      let completedTasks = 0;

      for (const platform of activePlatforms) {
        const folder = zip.folder(platform.name);
        if (!folder) continue;

        const orderedAssets: AssetType[] = [
          'hero', 'fop', 'bop', 'side', 'lifestyle', 'lifestyle2', 'lifestyle3', 'nutrition', 'ingredients', 'marketing', 'fssai', 'ean'
        ];

        let amazonCounter = 1;

        for (const type of orderedAssets) {
          const asset = assets[type];
          if (!asset) continue;

          setStatus({
            isProcessing: true,
            progress: Math.round((completedTasks / totalTasks) * 100),
            currentTask: `Processing ${platform.name}...`,
            completed: false
          });

          // Yield to UI thread
          await new Promise(resolve => requestAnimationFrame(resolve));

          const filename = getFilename(platform.id, type, amazonCounter, Boolean(assets.hero));
          
          if (!filename) {
            completedTasks++; 
            continue;
          }

          const img = await loadImage(asset.file);
          const blob = await processImage(img, platform, type);
          
          folder.file(filename, blob);
          
          if (platform.id === 'amazon' || platform.id === 'flipkart' || platform.id === 'bigbasket') {
            amazonCounter++;
          }
          
          completedTasks++;
        }
      }

      setStatus({ isProcessing: true, progress: 100, currentTask: 'Finalizing ZIP...', completed: false });
      
      const content = await zip.generateAsync({ type: 'blob' });
      setGeneratedZip(content);
      setStatus({ isProcessing: false, progress: 100, currentTask: 'Complete', completed: true });

    } catch (error) {
      console.error(error);
      setStatus({ isProcessing: false, progress: 0, currentTask: 'Error', completed: false, error: 'Failed' });
    }
  };

  const handleDownload = () => {
    if (generatedZip) {
      const zipName = productName.trim().replace(/\.zip$/i, '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[.\s]+$/, '');
      saveAs(generatedZip, `${zipName || 'PDP_Assets_Generated'}.zip`);
    }
  };

  const resetGenerator = () => {
    setStatus({ isProcessing: false, progress: 0, currentTask: '', completed: false });
    setGeneratedZip(null);
  };

  const missingCount = ASSET_CONFIG.filter(c => c.required && !assets[c.type]).length;
  const isReady = missingCount === 0;

  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-stone-950 text-stone-800 dark:text-stone-100 font-sans bg-dot-pattern selection:bg-emerald-100 selection:text-emerald-900 transition-colors duration-500">
      
      {/* Floating Header */}
      <motion.header 
        initial={{ y: -100, x: "-50%", opacity: 0 }}
        animate={{ y: 0, x: "-50%", opacity: 1 }}
        className="fixed top-4 lg:top-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl px-0"
      >
        <div className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-xl shadow-lg shadow-stone-200/50 dark:shadow-black/20 rounded-full px-6 lg:px-8 py-3 lg:py-4 border border-stone-200/50 dark:border-stone-800 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-stone-900 dark:bg-white text-white dark:text-stone-900 p-1.5 rounded-lg">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-sm lg:text-base font-bold tracking-tight">PDP AutoGen</span>
          </div>
          
          {/* Desktop Steps */}
          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-stone-500">
            <div className="flex items-center gap-2">
              <span className={cn("w-5 h-5 rounded-full flex items-center justify-center border", isReady ? "bg-emerald-100 border-emerald-200 text-emerald-700" : "bg-stone-100 border-stone-200")}>1</span>
              <span className={cn("transition-colors", isReady ? "text-emerald-600" : "")}>Upload</span>
            </div>
            <div className="w-8 h-px bg-stone-200 dark:bg-stone-800" />
            <div className="flex items-center gap-2">
              <span className={cn("w-5 h-5 rounded-full flex items-center justify-center border", isReady ? "bg-emerald-100 border-emerald-200 text-emerald-700" : "bg-stone-100 border-stone-200")}>2</span>
              <span className={cn("transition-colors", isReady ? "text-emerald-600" : "")}>Select</span>
            </div>
            <div className="w-8 h-px bg-stone-200 dark:bg-stone-800" />
            <div className="flex items-center gap-2">
              <span className={cn("w-5 h-5 rounded-full flex items-center justify-center border", status.completed ? "bg-emerald-100 border-emerald-200 text-emerald-700" : "bg-stone-100 border-stone-200")}>3</span>
              <span className={cn("transition-colors", status.completed ? "text-emerald-600" : "")}>Download</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-4 w-px bg-stone-200 dark:bg-stone-800 hidden md:block" />
            <button 
              onClick={toggleTheme}
              className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors p-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row min-h-screen pt-24 lg:pt-32 pb-32 lg:pb-12 px-4 lg:px-6 max-w-[1600px] mx-auto gap-8 lg:gap-10">
        
        {/* Main Canvas (Left / Top) */}
        <main className="w-full lg:flex-1 min-w-0">
          <div className="mb-6 lg:mb-10">
            <h1 className="text-3xl lg:text-4xl font-bold text-stone-800 dark:text-white tracking-tight mb-3">
              Asset Canvas
            </h1>
            <p className="text-base lg:text-lg text-stone-500 dark:text-stone-400 max-w-2xl">
              Drag and drop your source files below. We'll automatically resize, rename, and format them for every platform.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
            {ASSET_CONFIG.map((config) => (
              <AssetUploader
                key={config.type}
                type={config.type}
                label={config.label}
                required={config.required}
                asset={assets[config.type]}
                onUpload={handleUpload}
                onRemove={handleRemove}
              />
            ))}
          </div>
        </main>

        {/* Right Sidebar (Platforms & Actions) */}
        <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-6 lg:sticky lg:top-32 lg:h-[calc(100vh-10rem)]">
          
          {/* Platform Selection */}
          <div className="lg:flex-1 lg:overflow-y-auto pr-0 lg:pr-2 scrollbar-hide space-y-4">
             <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-stone-800 dark:text-white uppercase tracking-wider">
                  Target Platforms
                </h2>
                <span className="text-xs text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
                  {Object.values(selectedPlatforms).filter(Boolean).length} Selected
                </span>
             </div>
             
             <div className="space-y-3 lg:space-y-2">
                {Object.values(PLATFORMS).map((platform) => (
                  <PlatformCard
                    key={platform.id}
                    platform={platform}
                    isSelected={selectedPlatforms[platform.id as PlatformId]}
                    onToggle={() => togglePlatform(platform.id as PlatformId)}
                  />
                ))}
             </div>
          </div>

          {/* Mobile Only: Required Assets Progress (Below Platforms) */}
          <div className="lg:hidden">
             {!status.isProcessing && !status.completed && (
               <ProgressIndicator missingCount={missingCount} isReady={isReady} />
             )}
          </div>

          {/* Desktop Only: Sticky Action Area */}
          <div className="hidden lg:block shrink-0 pt-6 border-t border-stone-200 dark:border-stone-800">
            <AnimatePresence mode="wait">
              {status.isProcessing ? (
                <ProcessingState status={status} />
              ) : status.completed ? (
                <SuccessState
                  onReset={resetGenerator}
                  onDownload={handleDownload}
                  productName={productName}
                  onProductNameChange={setProductName}
                />
              ) : (
                <div className="space-y-3">
                  <ProgressIndicator missingCount={missingCount} isReady={isReady} />
                  <GenerateButton isReady={isReady} onClick={generateImages} />
                </div>
              )}
            </AnimatePresence>

            <div className="mt-6 text-center">
               <span className="text-xs text-stone-400 dark:text-stone-600">
                 Created by{' '}
                 <a 
                   href="https://sharifshaz.framer.website/" 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="font-medium text-stone-500 dark:text-stone-500 hover:text-stone-800 dark:hover:text-stone-300 transition-colors underline decoration-stone-300 dark:decoration-stone-700 underline-offset-2"
                 >
                   Sharif Shaz
                 </a>
               </span>
            </div>
          </div>

          {/* Mobile Footer Credit */}
          <div className="lg:hidden text-center pb-4">
               <span className="text-xs text-stone-400 dark:text-stone-600">
                 Created by{' '}
                 <a 
                   href="https://sharifshaz.framer.website/" 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="font-medium text-stone-500 dark:text-stone-500 hover:text-stone-800 dark:hover:text-stone-300 transition-colors underline decoration-stone-300 dark:decoration-stone-700 underline-offset-2"
                 >
                   Sharif Shaz
                 </a>
               </span>
          </div>

        </aside>

      </div>

      {/* Mobile Sticky CTA Footer */}
      <AnimatePresence>
        {!status.completed && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 dark:bg-stone-900/90 backdrop-blur-xl border-t border-stone-200 dark:border-stone-800 lg:hidden z-40"
          >
            {status.isProcessing ? (
               <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                      <span className="text-sm font-semibold text-stone-700 dark:text-stone-200">Processing...</span>
                    </div>
                    <div className="h-1 w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-emerald-500"
                        animate={{ width: `${status.progress}%` }}
                      />
                    </div>
                  </div>
               </div>
            ) : (
               <GenerateButton isReady={isReady} onClick={generateImages} className="shadow-none" />
            )}
          </motion.div>
        )}
        
        {/* Mobile Success Toast (Sticky Bottom) */}
        {status.completed && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="fixed bottom-0 left-0 right-0 p-4 bg-emerald-50 dark:bg-stone-900 border-t border-emerald-100 dark:border-stone-800 lg:hidden z-40"
          >
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                   <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Assets Ready!</h3>
                   <p className="text-xs text-emerald-600/80 dark:text-emerald-400">Verified &gt; 100KB.</p>
                </div>
                <Button onClick={handleDownload} className="h-10 px-4 text-xs whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white border-none">
                  <Download className="w-4 h-4 mr-1.5" />
                  Download
                </Button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
