export type AssetType = 
  | 'hero' 
  | 'fop' 
  | 'bop' 
  | 'side' 
  | 'lifestyle' 
  | 'lifestyle2'
  | 'lifestyle3'
  | 'nutrition' 
  | 'ingredients' 
  | 'fssai' 
  | 'ean' 
  | 'marketing'; 

export interface UploadedAsset {
  file: File;
  preview: string;
  type: AssetType;
  id: string;
}

export type PlatformId = 'amazon' | 'blinkit' | 'swiggy' | 'zepto' | 'jiomart' | 'bigbasket' | 'flipkart';

export interface PlatformConfig {
  id: PlatformId;
  name: string;
  width: number;
  height: number;
  logo?: string;
  fit?: 'contain' | 'cover'; 
  rules: {
    background: 'white' | 'transparent';
    exceptions?: Partial<Record<AssetType, 'white' | 'transparent'>>;
    fitExceptions?: Partial<Record<AssetType, 'contain' | 'cover'>>; 
  };
}

export interface ProcessingStatus {
  isProcessing: boolean;
  progress: number;
  currentTask: string;
  completed: boolean;
  error?: string;
}

export interface AppState {
  assets: Partial<Record<AssetType, UploadedAsset>>;
  selectedPlatforms: Record<PlatformId, boolean>;
}
