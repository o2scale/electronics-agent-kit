/**
 * PCB Layout Types
 * 
 * Type definitions for PCB layout generation
 */

// ============================================================================
// UNITS AND COORDINATES
// ============================================================================

/**
 * PCB coordinates are in mils (1 mil = 0.001 inch = 0.0254mm)
 */
export interface Point {
  x: number;
  y: number;
}

/**
 * Rectangle bounds
 */
export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Convert mm to mils
 */
export function mmToMils(mm: number): number {
  return mm / 0.0254;
}

/**
 * Convert mils to mm
 */
export function milsToMm(mils: number): number {
  return mils * 0.0254;
}

// ============================================================================
// LAYER DEFINITIONS
// ============================================================================

export const Layer = {
  TOP: 1,
  BOTTOM: 2,
  TOP_SILKSCREEN: 3,
  BOTTOM_SILKSCREEN: 4,
  TOP_SOLDER_MASK: 5,
  BOTTOM_SOLDER_MASK: 6,
  TOP_PASTE_MASK: 7,
  BOTTOM_PASTE_MASK: 8,
  TOP_ASSEMBLY: 9,
  BOTTOM_ASSEMBLY: 10,
  BOARD_OUTLINE: 11,
  MULTI: 12,
  INNER_1: 15,
  INNER_2: 16,
  INNER_3: 17,
  INNER_4: 18,
} as const;

export type LayerId = typeof Layer[keyof typeof Layer];

// ============================================================================
// DESIGN RULES
// ============================================================================

/**
 * Design rules for PCB manufacturing
 */
export interface DesignRules {
  /** Minimum trace width (mils) */
  minTraceWidth: number;
  
  /** Minimum trace spacing (mils) */
  minTraceSpacing: number;
  
  /** Minimum via hole diameter (mils) */
  minViaDrill: number;
  
  /** Minimum via pad diameter (mils) */
  minViaDiameter: number;
  
  /** Minimum hole to hole spacing (mils) */
  minHoleToHole: number;
  
  /** Minimum copper to board edge (mils) */
  minCopperToEdge: number;
  
  /** Default trace width (mils) */
  defaultTraceWidth: number;
  
  /** Default via hole diameter (mils) */
  defaultViaDrill: number;
  
  /** Default via pad diameter (mils) */
  defaultViaDiameter: number;
  
  /** Power trace width (mils) */
  powerTraceWidth: number;
}

/**
 * JLCPCB standard design rules
 */
export const JLCPCB_STANDARD: DesignRules = {
  minTraceWidth: 6,        // 6 mil = 0.15mm
  minTraceSpacing: 6,      // 6 mil = 0.15mm
  minViaDrill: 12,         // 12 mil = 0.3mm
  minViaDiameter: 24,      // 24 mil = 0.6mm
  minHoleToHole: 20,       // 20 mil = 0.5mm
  minCopperToEdge: 10,     // 10 mil = 0.25mm
  defaultTraceWidth: 8,    // 8 mil = 0.2mm
  defaultViaDrill: 12,
  defaultViaDiameter: 24,
  powerTraceWidth: 20,     // 20 mil = 0.5mm for power
};

/**
 * JLCPCB advanced design rules (extra cost)
 */
export const JLCPCB_ADVANCED: DesignRules = {
  minTraceWidth: 4,        // 4 mil = 0.1mm
  minTraceSpacing: 4,
  minViaDrill: 8,          // 8 mil = 0.2mm
  minViaDiameter: 16,      // 16 mil = 0.4mm
  minHoleToHole: 10,
  minCopperToEdge: 8,
  defaultTraceWidth: 6,
  defaultViaDrill: 10,
  defaultViaDiameter: 20,
  powerTraceWidth: 16,
};

// ============================================================================
// BOARD OUTLINE
// ============================================================================

/**
 * Board outline specification
 */
export interface BoardOutline {
  /** Board width (mils) */
  width: number;
  
  /** Board height (mils) */
  height: number;
  
  /** Corner radius (mils), 0 for square corners */
  cornerRadius: number;
  
  /** Origin offset X (mils) */
  originX: number;
  
  /** Origin offset Y (mils) */
  originY: number;
}

/**
 * Common board sizes
 */
export const BoardSizes = {
  /** 50x50mm - Small breakout */
  SMALL: { width: mmToMils(50), height: mmToMils(50), cornerRadius: mmToMils(2), originX: 0, originY: 0 },
  
  /** 100x100mm - Standard prototype */
  MEDIUM: { width: mmToMils(100), height: mmToMils(100), cornerRadius: mmToMils(3), originX: 0, originY: 0 },
  
  /** 100x50mm - Narrow board */
  NARROW: { width: mmToMils(100), height: mmToMils(50), cornerRadius: mmToMils(2), originX: 0, originY: 0 },
  
  /** Credit card size (85.6 x 54mm) */
  CREDIT_CARD: { width: mmToMils(85.6), height: mmToMils(54), cornerRadius: mmToMils(3), originX: 0, originY: 0 },
} as const;

// ============================================================================
// COMPONENT PLACEMENT
// ============================================================================

/**
 * Placement zone on the PCB
 */
export interface PlacementZone {
  /** Zone identifier */
  id: string;
  
  /** Zone bounds */
  bounds: Bounds;
  
  /** Zone purpose */
  purpose: 'power' | 'mcu' | 'io' | 'connector' | 'general';
  
  /** Preferred layer */
  layer: LayerId;
}

/**
 * Component placement specification
 */
export interface ComponentPlacement {
  /** Component designator (e.g., U1, R1) */
  designator: string;
  
  /** X position (mils) */
  x: number;
  
  /** Y position (mils) */
  y: number;
  
  /** Rotation (degrees) */
  rotation: number;
  
  /** Layer */
  layer: LayerId;
  
  /** Is position locked */
  locked: boolean;
}

/**
 * Placement grid settings
 */
export interface PlacementGrid {
  /** Grid size (mils) */
  size: number;
  
  /** Snap to grid */
  snap: boolean;
}

/**
 * Default placement grid (50 mil = 1.27mm)
 */
export const DEFAULT_PLACEMENT_GRID: PlacementGrid = {
  size: 50,
  snap: true,
};

// ============================================================================
// ROUTING
// ============================================================================

/**
 * Net class for routing rules
 */
export interface NetClass {
  /** Class name */
  name: string;
  
  /** Trace width (mils) */
  traceWidth: number;
  
  /** Via drill size (mils) */
  viaDrill: number;
  
  /** Via diameter (mils) */
  viaDiameter: number;
  
  /** Clearance to other nets (mils) */
  clearance: number;
  
  /** Net patterns that belong to this class */
  patterns: string[];
}

/**
 * Default net classes
 */
export const DEFAULT_NET_CLASSES: NetClass[] = [
  {
    name: 'Default',
    traceWidth: 8,
    viaDrill: 12,
    viaDiameter: 24,
    clearance: 6,
    patterns: ['*'],
  },
  {
    name: 'Power',
    traceWidth: 20,
    viaDrill: 16,
    viaDiameter: 32,
    clearance: 8,
    patterns: ['VCC', 'GND', '3V3', '5V', 'VIN', 'VBUS'],
  },
  {
    name: 'HighSpeed',
    traceWidth: 8,
    viaDrill: 12,
    viaDiameter: 24,
    clearance: 8,
    patterns: ['USB_D*', 'ETH_*', 'CLK*'],
  },
];

/**
 * Trace segment
 */
export interface TraceSegment {
  /** Start point */
  start: Point;
  
  /** End point */
  end: Point;
  
  /** Trace width (mils) */
  width: number;
  
  /** Layer */
  layer: LayerId;
  
  /** Net name */
  net: string;
}

/**
 * Via definition
 */
export interface Via {
  /** Position */
  position: Point;
  
  /** Hole diameter (mils) */
  drill: number;
  
  /** Pad diameter (mils) */
  diameter: number;
  
  /** Net name */
  net: string;
  
  /** Start layer */
  startLayer: LayerId;
  
  /** End layer */
  endLayer: LayerId;
}

// ============================================================================
// COPPER POUR
// ============================================================================

/**
 * Copper pour (zone) specification
 */
export interface CopperPour {
  /** Pour identifier */
  id: string;
  
  /** Net name */
  net: string;
  
  /** Layer */
  layer: LayerId;
  
  /** Outline polygon (array of points) */
  outline: Point[];
  
  /** Fill type */
  fillType: 'solid' | 'hatched' | 'none';
  
  /** Clearance to other copper (mils) */
  clearance: number;
  
  /** Minimum island area (mils²) */
  minIslandArea: number;
  
  /** Thermal relief settings */
  thermalRelief: {
    enabled: boolean;
    gap: number;
    spokeWidth: number;
  };
}

// ============================================================================
// PCB ASSEMBLY
// ============================================================================

/**
 * Complete PCB layout specification
 */
export interface PCBLayout {
  /** Board name */
  name: string;
  
  /** Board outline */
  outline: BoardOutline;
  
  /** Number of layers */
  layerCount: 2 | 4 | 6;
  
  /** Design rules */
  designRules: DesignRules;
  
  /** Component placements */
  components: ComponentPlacement[];
  
  /** Trace segments */
  traces: TraceSegment[];
  
  /** Vias */
  vias: Via[];
  
  /** Copper pours */
  pours: CopperPour[];
  
  /** Net classes */
  netClasses: NetClass[];
  
  /** Mounting holes */
  mountingHoles: Point[];
}
