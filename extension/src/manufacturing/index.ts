/**
 * Manufacturing Module for EasyEDA Pro
 * 
 * Export manufacturing files (Gerber, BOM, CPL) and validate designs
 */

// Re-export types
export * from './types';

// Re-export export functions
export * from './export';

// Re-export validation functions
export * from './validation';

// Import for convenience namespace
import {
  exportGerber,
  exportGerberToFile,
  exportBom,
  exportBomToFile,
  getBomTemplates,
  exportCpl,
  exportCplToFile,
  export3DModel,
  export3DShell,
  exportDxf,
  exportPdf,
  exportNetlist,
  exportDsn,
  exportOdbPlusPlus,
  exportIpcD356A,
  exportFlyingProbeTest,
  exportTestPointReport,
  exportJlcpcbPackage,
  quickExportJlcpcb,
} from './export';

import {
  validateForManufacturing,
  getDesignStats,
  showValidationResults,
  quickValidate,
  JLCPCB_LIMITS,
} from './validation';

import {
  JLCPCB_PRESET,
  GENERIC_PRESET,
} from './types';

/**
 * Manufacturing utilities namespace
 */
export const manufacturing = {
  // Export functions
  exportGerber,
  exportGerberToFile,
  exportBom,
  exportBomToFile,
  getBomTemplates,
  exportCpl,
  exportCplToFile,
  export3DModel,
  export3DShell,
  exportDxf,
  exportPdf,
  exportNetlist,
  exportDsn,
  exportOdbPlusPlus,
  exportIpcD356A,
  exportFlyingProbeTest,
  exportTestPointReport,
  
  // JLCPCB-specific
  exportJlcpcbPackage,
  quickExportJlcpcb,
  
  // Validation
  validateForManufacturing,
  getDesignStats,
  showValidationResults,
  quickValidate,
  
  // Constants
  JLCPCB_LIMITS,
  JLCPCB_PRESET,
  GENERIC_PRESET,
};

// Default export
export default manufacturing;
