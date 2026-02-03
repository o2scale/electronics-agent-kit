/**
 * Manufacturing Export Types for EasyEDA Pro
 * 
 * Type definitions for Gerber, BOM, CPL, and other manufacturing outputs
 */

// ============================================================================
// GERBER EXPORT OPTIONS
// ============================================================================

export interface GerberOptions {
  /** Output file name (default: project name) */
  fileName?: string;
  
  /** Generate color silkscreen files (JLCPCB specific) */
  colorSilkscreen?: boolean;
  
  /** Unit for coordinates */
  unit?: 'mm' | 'inch';
  
  /** Gerber format precision */
  digitalFormat?: {
    integerNumber: number;  // Digits before decimal
    decimalNumber: number;  // Digits after decimal
  };
  
  /** Additional output files */
  includeFiles?: {
    metallicDrillingInfo?: boolean;
    nonMetallicDrillingInfo?: boolean;
    drillTable?: boolean;
    flyingProbeTestFile?: boolean;
  };
  
  /** Specific layers to export (default: all production layers) */
  layers?: Array<{
    layerId: number;
    isMirror: boolean;
  }>;
  
  /** Objects to include in export */
  objects?: GerberObject[];
}

export type GerberObject = 
  | 'Pad'
  | 'Via'
  | 'Track'
  | 'Text'
  | 'Image'
  | 'Dimension'
  | 'BoardOutline'
  | 'BoardCutout'
  | 'CopperFilled'
  | 'SolidRegion'
  | 'FPCStiffener'
  | 'Line'
  | 'PlaneZone'
  | 'ComponentProperty'
  | 'ComponentSilkscreen'
  | 'TearDrop';

// ============================================================================
// BOM EXPORT OPTIONS
// ============================================================================

export interface BomOptions {
  /** Output file name */
  fileName?: string;
  
  /** Output format */
  fileType?: 'xlsx' | 'csv';
  
  /** BOM template to use */
  template?: string;
  
  /** Filter rules */
  filterOptions?: Array<{
    property: string;
    includeValue: boolean | string;
  }>;
  
  /** Statistics columns to include */
  statistics?: string[];
  
  /** Property columns to include */
  properties?: string[];
  
  /** Column configuration */
  columns?: BomColumn[];
}

export interface BomColumn {
  /** Column title */
  title: string;
  
  /** Sort order */
  sort?: 'asc' | 'desc' | null;
  
  /** Group by this column */
  group?: boolean;
  
  /** Column order weight (higher = more left) */
  orderWeight?: number;
}

/** JLCPCB-specific BOM format */
export interface JlcpcbBomRow {
  designator: string;
  quantity: number;
  value?: string;
  footprint?: string;
  lcscPartNumber?: string;
  manufacturer?: string;
  manufacturerPart?: string;
}

// ============================================================================
// CPL (PICK AND PLACE) OPTIONS
// ============================================================================

export interface CplOptions {
  /** Output file name */
  fileName?: string;
  
  /** Output format */
  fileType?: 'xlsx' | 'csv';
  
  /** Unit for coordinates */
  unit?: 'mm' | 'mil';
}

/** JLCPCB CPL format */
export interface JlcpcbCplRow {
  designator: string;
  midX: number;
  midY: number;
  layer: 'top' | 'bottom';
  rotation: number;
}

// ============================================================================
// 3D MODEL EXPORT OPTIONS
// ============================================================================

export interface Model3DOptions {
  /** Output file name */
  fileName?: string;
  
  /** File format */
  fileType?: 'step' | 'obj';
  
  /** Elements to include */
  elements?: Array<'Component Model' | 'Via' | 'Silkscreen' | 'Wire In Signal Layer'>;
  
  /** Export mode */
  modelMode?: 'Outfit' | 'Parts';  // Outfit = assembly, Parts = separate
  
  /** Auto-generate models for components without 3D models */
  autoGenerateModels?: boolean;
}

export interface Shell3DOptions {
  fileName?: string;
  fileType?: 'stl' | 'step' | 'obj';
}

// ============================================================================
// OTHER EXPORT OPTIONS
// ============================================================================

export interface DxfOptions {
  fileName?: string;
  layers?: Array<{
    layerId: number;
    mirror: boolean;
  }>;
  objects?: string[];
}

export interface PdfOptions {
  fileName?: string;
  // Note: Some options not yet available in API
}

export interface NetlistOptions {
  fileName?: string;
  netlistType?: 'Protel' | 'Altium' | 'PADS' | 'OrCAD';  // Mapped from ESYS_NetlistType
}

// ============================================================================
// MANUFACTURING PACKAGE
// ============================================================================

export interface ManufacturingPackage {
  /** Gerber files (ZIP) */
  gerber?: File;
  
  /** BOM file */
  bom?: File;
  
  /** Pick and place file */
  cpl?: File;
  
  /** 3D model */
  model3d?: File;
  
  /** PDF documentation */
  pdf?: File;
  
  /** Timestamp */
  exportedAt: Date;
  
  /** Project name */
  projectName: string;
}

export interface JlcpcbPackage extends ManufacturingPackage {
  /** Files ready for JLCPCB upload */
  jlcpcbReady: boolean;
  
  /** Validation messages */
  messages: string[];
}

// ============================================================================
// EXPORT PRESETS
// ============================================================================

export interface ExportPreset {
  name: string;
  description: string;
  gerber: GerberOptions;
  bom: BomOptions;
  cpl: CplOptions;
}

/** Preset for JLCPCB manufacturing */
export const JLCPCB_PRESET: ExportPreset = {
  name: 'JLCPCB Standard',
  description: 'Standard export settings for JLCPCB PCB fabrication and assembly',
  gerber: {
    colorSilkscreen: true,
    unit: 'mm',
    digitalFormat: { integerNumber: 4, decimalNumber: 6 },
    includeFiles: {
      metallicDrillingInfo: true,
      nonMetallicDrillingInfo: true,
      drillTable: true,
      flyingProbeTestFile: false,
    },
  },
  bom: {
    fileType: 'csv',
    properties: ['Designator', 'Quantity', 'Value', 'Footprint', 'LCSC Part#'],
  },
  cpl: {
    fileType: 'csv',
    unit: 'mm',
  },
};

/** Preset for generic manufacturing */
export const GENERIC_PRESET: ExportPreset = {
  name: 'Generic',
  description: 'Generic export settings compatible with most PCB fabs',
  gerber: {
    colorSilkscreen: false,
    unit: 'mm',
    digitalFormat: { integerNumber: 3, decimalNumber: 5 },
    includeFiles: {
      metallicDrillingInfo: true,
      nonMetallicDrillingInfo: true,
      drillTable: true,
      flyingProbeTestFile: false,
    },
  },
  bom: {
    fileType: 'xlsx',
    properties: ['Designator', 'Quantity', 'Value', 'Footprint', 'Description'],
  },
  cpl: {
    fileType: 'csv',
    unit: 'mm',
  },
};
