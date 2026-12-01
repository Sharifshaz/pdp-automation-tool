import { PlatformConfig, AssetType } from '../types';

export const PLATFORMS: Record<string, PlatformConfig> = {
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    width: 2000,
    height: 2000,
    fit: 'contain',
    rules: {
      background: 'white',
    },
  },
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    width: 2000,
    height: 2000,
    fit: 'contain',
    rules: {
      background: 'white',
    },
  },
  bigbasket: {
    id: 'bigbasket',
    name: 'BigBasket',
    width: 2000,
    height: 2000,
    fit: 'contain',
    rules: {
      background: 'white',
    },
  },
  blinkit: {
    id: 'blinkit',
    name: 'Blinkit',
    width: 1000,
    height: 1000,
    fit: 'contain',
    rules: {
      background: 'white',
      exceptions: {
        fop: 'transparent',
      },
    },
  },
  swiggy: {
    id: 'swiggy',
    name: 'Swiggy Instamart',
    width: 1200,
    height: 1286,
    fit: 'cover', // Default to cover (Full Bleed) for Lifestyle, etc.
    rules: {
      background: 'white',
      exceptions: {
        fop: 'transparent',
        bop: 'transparent',  // BOPa
        side: 'transparent', // BOPb
      },
      fitExceptions: {
        fop: 'contain',   // Do NOT crop FOP
        bop: 'contain',   // Do NOT crop BOPa
        side: 'contain',  // Do NOT crop BOPb
      }
    },
  },
  zepto: {
    id: 'zepto',
    name: 'Zepto',
    width: 1200,
    height: 1200,
    fit: 'contain',
    rules: {
      background: 'white',
      exceptions: {
        fop: 'transparent',
        bop: 'transparent',  // BOPa
        side: 'transparent', // BOPb
      },
    },
  },
  jiomart: {
    id: 'jiomart',
    name: 'JioMart',
    width: 1000,
    height: 1000,
    fit: 'contain',
    rules: {
      background: 'white',
    },
  },
};

// Helper to get filename based on platform and asset type
export const getFilename = (
  platformId: string,
  assetType: AssetType,
  index: number
): string | null => {
  // Hardcoded SKU Prefix
  const skuPrefix = 'RR_SKU_CODE'; 
  let name = '';

  switch (platformId) {
    case 'amazon':
    case 'flipkart':
    case 'bigbasket':
      // Amazon/Flipkart/BigBasket: 0.png (Hero), 1.png, 2.png...
      if (assetType === 'hero') return '0.png'; 
      
      // Standard numbered assets (1, 2, 3...)
      name = `${index}`;
      break;

    case 'blinkit':
      const blinkitMap: Partial<Record<AssetType, string>> = {
        hero: '0_Hero',
        fop: '1_FOP',
        bop: '2_BOPa',
        side: '3_BOPb',
        lifestyle: '4_USP_Lifestyle_1',
        lifestyle2: '4b_USP_Lifestyle_2',
        lifestyle3: '4c_USP_Lifestyle_3',
        nutrition: '5_Nutrition',
        ingredients: '6_Ingredients',
        marketing: '7_Marketing_Mfg',
        fssai: '8_FSSAI',
        ean: '9_UPC_EAN'
      };
      if (!blinkitMap[assetType]) return null;
      name = blinkitMap[assetType]!;
      break;

    case 'swiggy':
      const swiggyMap: Partial<Record<AssetType, string>> = {
        hero: '0_Hero',
        fop: '1_FOP_Main',
        bop: '2_BOPa_Main',
        side: '3_BOPb_Main',
        lifestyle: '4_USP_Key_Features_1',
        lifestyle2: '4b_USP_Key_Features_2',
        lifestyle3: '4c_USP_Key_Features_3',
        nutrition: '5_Nutrition',
        ingredients: '6_Ingredients',
        ean: '7_EAN',
        fssai: '8_FSSAI'
      };
      if (!swiggyMap[assetType]) return null;
      name = swiggyMap[assetType]!;
      break;

    case 'zepto':
      const zeptoMap: Partial<Record<AssetType, string>> = {
        hero: '0_Hero',
        fop: '1_FOP',
        bop: '2_BOPa',
        side: '3_BOPb',
        lifestyle: '4_Lifestyle_1',
        lifestyle2: '4b_Lifestyle_2',
        lifestyle3: '4c_Lifestyle_3',
        nutrition: '5_Nutrition',
        ingredients: '6_Ingredients',
        ean: '7_EAN',
        fssai: '8_FSSAI'
      };
      if (!zeptoMap[assetType]) return null;
      name = zeptoMap[assetType]!;
      break;

    case 'jiomart':
      // JioMart strict list. No Hero.
      if (assetType === 'hero') return null;

      const jioMap: Partial<Record<AssetType, string>> = {
        fop: '1_Front',
        bop: '2_Back_R',
        side: '3_Back_L',
        fssai: '4_FSSAI',
        nutrition: '5_Nutrition',
        ingredients: '6_Ingredients',
        ean: '7_EAN',
        marketing: '8_Manufacturer',
        lifestyle: '9_Lifestyle_1',
        lifestyle2: '10_Lifestyle_2',
        lifestyle3: '11_Lifestyle_3',
      };
      
      if (!jioMap[assetType]) return null;
      name = `${skuPrefix}_${jioMap[assetType]}`;
      break;

    default:
      name = `${assetType}_${index}`;
  }

  // Ensure extension is .png
  return name.endsWith('.png') ? name : `${name}.png`;
};
