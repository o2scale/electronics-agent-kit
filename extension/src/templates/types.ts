/**
 * Template System Types
 * 
 * Defines the structure for subcircuit templates that can be
 * assembled into complete schematics by AI agents.
 */

// ============================================================================
// CORE TYPES
// ============================================================================

/**
 * A component within a template
 */
export interface TemplateComponent {
  /** Unique ID within the template */
  id: string;
  
  /** LCSC part number */
  lcsc: string;
  
  /** Component description (for documentation) */
  description: string;
  
  /** Relative X position within template (schematic units) */
  x: number;
  
  /** Relative Y position within template */
  y: number;
  
  /** Rotation in degrees (0, 90, 180, 270) */
  rotation: number;
  
  /** Whether component is mirrored */
  mirror?: boolean;
  
  /** Designator prefix (e.g., 'R', 'C', 'U') */
  designatorPrefix: string;
  
  /** Pin mappings: pin name/number -> net name */
  pins: Record<string, string>;
}

/**
 * A wire segment within a template
 */
export interface TemplateWire {
  /** Wire points as [x1, y1, x2, y2, ...] relative to template origin */
  points: number[];
  
  /** Net name this wire belongs to */
  net: string;
}

/**
 * A power symbol within a template
 */
export interface TemplatePowerSymbol {
  /** Symbol type */
  type: 'Power' | 'Ground' | 'AnalogGround';
  
  /** Net name */
  net: string;
  
  /** Relative X position */
  x: number;
  
  /** Relative Y position */
  y: number;
  
  /** Rotation */
  rotation?: number;
}

/**
 * A net exposed by a template for external connection
 */
export interface TemplatePort {
  /** Net name */
  net: string;
  
  /** Port direction for hierarchical designs */
  direction: 'IN' | 'OUT' | 'BI' | 'POWER' | 'GND';
  
  /** Suggested connection point X (relative) */
  x: number;
  
  /** Suggested connection point Y (relative) */
  y: number;
  
  /** Description of this port */
  description: string;
}

/**
 * Complete subcircuit template definition
 */
export interface SubcircuitTemplate {
  /** Unique template identifier */
  id: string;
  
  /** Human-readable name */
  name: string;
  
  /** Template description */
  description: string;
  
  /** Template category */
  category: 'power' | 'mcu' | 'interface' | 'sensor' | 'io' | 'connector';
  
  /** Template version */
  version: string;
  
  /** Bounding box width (schematic units) */
  width: number;
  
  /** Bounding box height (schematic units) */
  height: number;
  
  /** Components in this template */
  components: TemplateComponent[];
  
  /** Internal wires */
  wires: TemplateWire[];
  
  /** Power symbols */
  powerSymbols: TemplatePowerSymbol[];
  
  /** Ports exposed for external connection */
  ports: TemplatePort[];
  
  /** Default net names used internally */
  internalNets: string[];
}

// ============================================================================
// PLACEMENT TYPES
// ============================================================================

/**
 * A placed instance of a template
 */
export interface PlacedTemplate {
  /** Reference to template definition */
  templateId: string;
  
  /** Instance ID (unique within the schematic) */
  instanceId: string;
  
  /** Absolute X position on schematic */
  x: number;
  
  /** Absolute Y position on schematic */
  y: number;
  
  /** Designator offset (e.g., if offset is 10, R1 becomes R11) */
  designatorOffset: number;
  
  /** Net name remapping (template net -> schematic net) */
  netMapping: Record<string, string>;
  
  /** Placed component IDs (after placement) */
  placedComponentIds: string[];
  
  /** Placed wire IDs (after placement) */
  placedWireIds: string[];
}

/**
 * Connection between two template ports
 */
export interface TemplateConnection {
  /** Source template instance ID */
  fromInstance: string;
  
  /** Source port net name */
  fromPort: string;
  
  /** Target template instance ID */
  toInstance: string;
  
  /** Target port net name */
  toPort: string;
  
  /** Resulting net name (optional, auto-generated if not specified) */
  netName?: string;
}

/**
 * Complete schematic assembly specification
 */
export interface SchematicAssembly {
  /** Assembly name */
  name: string;
  
  /** Description */
  description: string;
  
  /** Template instances to place */
  instances: PlacedTemplate[];
  
  /** Connections between templates */
  connections: TemplateConnection[];
  
  /** Global power nets */
  powerNets: {
    vcc: string;      // Main power (e.g., '5V', '3V3')
    gnd: string;      // Ground
    [key: string]: string;  // Additional power rails
  };
}

// ============================================================================
// GRID AND LAYOUT
// ============================================================================

/**
 * Grid settings for template placement
 */
export interface GridSettings {
  /** Grid unit size (schematic units, typically 100) */
  unit: number;
  
  /** Horizontal spacing between templates (in grid units) */
  horizontalSpacing: number;
  
  /** Vertical spacing between templates (in grid units) */
  verticalSpacing: number;
  
  /** Starting X position */
  originX: number;
  
  /** Starting Y position */
  originY: number;
}

/**
 * Default grid settings
 */
export const DEFAULT_GRID: GridSettings = {
  unit: 100,
  horizontalSpacing: 8,  // 800 units between templates
  verticalSpacing: 6,    // 600 units between rows
  originX: 500,
  originY: 500,
};

// ============================================================================
// PLACEMENT RESULT
// ============================================================================

/**
 * Result of placing a template
 */
export interface PlacementResult {
  success: boolean;
  instanceId: string;
  componentIds: string[];
  wireIds: string[];
  powerSymbolIds: string[];
  errors: string[];
}

/**
 * Result of assembling a complete schematic
 */
export interface AssemblyResult {
  success: boolean;
  placedInstances: PlacementResult[];
  connectionWireIds: string[];
  errors: string[];
  warnings: string[];
}
