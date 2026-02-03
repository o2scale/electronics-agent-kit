/**
 * PCB operations for Electronics Agent Kit
 * 
 * Provides high-level functions for PCB manipulation
 */

// Layer ID constants for convenience
export const Layers = {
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
} as const;

// ============================================================================
// COMPONENT OPERATIONS
// ============================================================================

/**
 * Get all components on the PCB
 * @returns Array of PCB components
 */
export async function getAllComponents(): Promise<any[]> {
  try {
    return await eda.pcb_PrimitiveComponent.getAll();
  } catch (error) {
    eda.sys_Log.error(`Error getting PCB components: ${error}`);
    return [];
  }
}

/**
 * Get a specific component by ID
 * @param componentId - Component primitive ID
 * @returns Component or undefined
 */
export async function getComponent(componentId: string): Promise<any> {
  try {
    return await eda.pcb_PrimitiveComponent.get(componentId);
  } catch (error) {
    eda.sys_Log.error(`Error getting component: ${error}`);
    return undefined;
  }
}

/**
 * Move a component on the PCB
 * @param componentId - Component primitive ID
 * @param x - New X coordinate (mils)
 * @param y - New Y coordinate (mils)
 * @param rotation - New rotation (degrees)
 * @returns Success status
 */
export async function moveComponent(
  componentId: string,
  x: number,
  y: number,
  rotation?: number
): Promise<boolean> {
  try {
    const props: any = { x, y };
    if (rotation !== undefined) {
      props.rotation = rotation;
    }
    
    const result = await eda.pcb_PrimitiveComponent.modify(componentId, props);
    return result !== undefined;
  } catch (error) {
    eda.sys_Log.error(`Error moving PCB component: ${error}`);
    return false;
  }
}

/**
 * Flip a component to the other side of the board
 * @param componentId - Component primitive ID
 * @param toBottom - True to move to bottom, false for top
 */
export async function flipComponent(
  componentId: string,
  toBottom: boolean
): Promise<boolean> {
  try {
    const layer = toBottom ? Layers.BOTTOM : Layers.TOP;
    const result = await eda.pcb_PrimitiveComponent.modify(componentId, { layer });
    return result !== undefined;
  } catch (error) {
    eda.sys_Log.error(`Error flipping component: ${error}`);
    return false;
  }
}

/**
 * Lock/unlock a component
 * @param componentId - Component primitive ID
 * @param locked - Lock state
 */
export async function lockComponent(
  componentId: string,
  locked: boolean
): Promise<boolean> {
  try {
    const result = await eda.pcb_PrimitiveComponent.modify(componentId, { locked });
    return result !== undefined;
  } catch (error) {
    eda.sys_Log.error(`Error locking component: ${error}`);
    return false;
  }
}

// ============================================================================
// TRACE OPERATIONS
// ============================================================================

/**
 * Create a trace (line segment)
 * @param startX - Start X coordinate (mils)
 * @param startY - Start Y coordinate (mils)
 * @param endX - End X coordinate (mils)
 * @param endY - End Y coordinate (mils)
 * @param width - Trace width (mils)
 * @param layer - Layer ID (use Layers.TOP, Layers.BOTTOM, etc.)
 * @param net - Optional net name
 * @returns Trace primitive ID or undefined
 */
export async function createTrace(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  width: number,
  layer: number,
  net?: string
): Promise<string | undefined> {
  try {
    const trace = await eda.pcb_PrimitiveLine.create(
      startX,
      startY,
      endX,
      endY,
      width,
      layer,
      net
    );
    
    return trace?.primitiveId;
  } catch (error) {
    eda.sys_Log.error(`Error creating trace: ${error}`);
    return undefined;
  }
}

/**
 * Get all traces
 * @param net - Optional filter by net name
 * @param layer - Optional filter by layer
 * @returns Array of traces
 */
export async function getAllTraces(net?: string, layer?: number): Promise<any[]> {
  try {
    return await eda.pcb_PrimitiveLine.getAll(net, layer);
  } catch (error) {
    eda.sys_Log.error(`Error getting traces: ${error}`);
    return [];
  }
}

// ============================================================================
// VIA OPERATIONS
// ============================================================================

/**
 * Create a via
 * @param x - X coordinate (mils)
 * @param y - Y coordinate (mils)
 * @param holeDiameter - Hole diameter (mils)
 * @param viaDiameter - Via pad diameter (mils)
 * @param net - Optional net name
 * @returns Via primitive ID or undefined
 */
export async function createVia(
  x: number,
  y: number,
  holeDiameter: number = 12,
  viaDiameter: number = 24,
  net?: string
): Promise<string | undefined> {
  try {
    const via = await eda.pcb_PrimitiveVia.create(
      x,
      y,
      holeDiameter,
      viaDiameter,
      net,
      'VIA'  // type
    );
    
    return via?.primitiveId;
  } catch (error) {
    eda.sys_Log.error(`Error creating via: ${error}`);
    return undefined;
  }
}

/**
 * Get all vias
 * @returns Array of vias
 */
export async function getAllVias(): Promise<any[]> {
  try {
    return await eda.pcb_PrimitiveVia.getAll();
  } catch (error) {
    eda.sys_Log.error(`Error getting vias: ${error}`);
    return [];
  }
}

// ============================================================================
// COPPER POUR OPERATIONS
// ============================================================================

/**
 * Create a copper pour (zone)
 * @param polygon - Array of coordinates defining the outline [x1, y1, x2, y2, ...]
 * @param layer - Layer ID
 * @param net - Net name (typically 'GND')
 * @returns Pour primitive ID or undefined
 */
export async function createPour(
  polygon: number[],
  layer: number,
  net: string
): Promise<string | undefined> {
  try {
    const pour = await eda.pcb_PrimitivePour.create(
      polygon,
      layer,
      net,
      'SOLID'  // fill method
    );
    
    return pour?.primitiveId;
  } catch (error) {
    eda.sys_Log.error(`Error creating pour: ${error}`);
    return undefined;
  }
}

/**
 * Create a rectangular ground pour
 * @param x - Left X coordinate (mils)
 * @param y - Top Y coordinate (mils)
 * @param width - Width (mils)
 * @param height - Height (mils)
 * @param layer - Layer ID
 * @param net - Net name (default 'GND')
 */
export async function createRectangularPour(
  x: number,
  y: number,
  width: number,
  height: number,
  layer: number,
  net: string = 'GND'
): Promise<string | undefined> {
  const polygon = [
    x, y,
    x + width, y,
    x + width, y + height,
    x, y + height,
    x, y  // close the polygon
  ];
  
  return createPour(polygon, layer, net);
}

// ============================================================================
// LAYER OPERATIONS
// ============================================================================

/**
 * Get layer information
 * @param layerId - Layer ID
 * @returns Layer info
 */
export async function getLayerInfo(layerId: number): Promise<any> {
  try {
    return await eda.pcb_Layer.getLayerInfo(layerId);
  } catch (error) {
    eda.sys_Log.error(`Error getting layer info: ${error}`);
    return undefined;
  }
}

/**
 * Get all layers
 * @returns Array of layer info
 */
export async function getAllLayers(): Promise<any[]> {
  try {
    return await eda.pcb_Layer.getAllLayers();
  } catch (error) {
    eda.sys_Log.error(`Error getting layers: ${error}`);
    return [];
  }
}

/**
 * Set active layer
 * @param layerId - Layer ID to activate
 */
export async function setActiveLayer(layerId: number): Promise<boolean> {
  try {
    return await eda.pcb_Layer.setActiveLayer(layerId);
  } catch (error) {
    eda.sys_Log.error(`Error setting active layer: ${error}`);
    return false;
  }
}

// ============================================================================
// VERIFICATION
// ============================================================================

/**
 * Run Design Rules Check
 * @returns DRC results
 */
export async function runDRC(): Promise<any> {
  try {
    eda.sys_Log.info('Running DRC...');
    const results = await eda.pcb_Drc.runDrc();
    
    eda.sys_Log.info('DRC complete');
    return results;
  } catch (error) {
    eda.sys_Log.error(`Error running DRC: ${error}`);
    return { errors: [] };
  }
}

// ============================================================================
// MANUFACTURING
// ============================================================================

/**
 * Export Gerber files
 * @param options - Export options
 */
export async function exportGerber(options?: any): Promise<any> {
  try {
    eda.sys_Log.info('Exporting Gerber files...');
    const result = await eda.pcb_ManufactureData.exportGerber(options);
    eda.sys_Log.info('Gerber export complete');
    return result;
  } catch (error) {
    eda.sys_Log.error(`Error exporting Gerber: ${error}`);
    return undefined;
  }
}

/**
 * Export drill files
 * @param options - Export options
 */
export async function exportDrill(options?: any): Promise<any> {
  try {
    eda.sys_Log.info('Exporting drill files...');
    const result = await eda.pcb_ManufactureData.exportDrill(options);
    eda.sys_Log.info('Drill export complete');
    return result;
  } catch (error) {
    eda.sys_Log.error(`Error exporting drill: ${error}`);
    return undefined;
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Convert millimeters to mils
 * @param mm - Value in millimeters
 * @returns Value in mils
 */
export function mmToMils(mm: number): number {
  return mm / 0.0254;
}

/**
 * Convert mils to millimeters
 * @param mils - Value in mils
 * @returns Value in millimeters
 */
export function milsToMm(mils: number): number {
  return mils * 0.0254;
}

// ============================================================================
// EXPORT MODULE
// ============================================================================

export const pcb = {
  // Layer constants
  Layers,
  
  // Component operations
  getAllComponents,
  getComponent,
  moveComponent,
  flipComponent,
  lockComponent,
  
  // Trace operations
  createTrace,
  getAllTraces,
  
  // Via operations
  createVia,
  getAllVias,
  
  // Pour operations
  createPour,
  createRectangularPour,
  
  // Layer operations
  getLayerInfo,
  getAllLayers,
  setActiveLayer,
  
  // Verification
  runDRC,
  
  // Manufacturing
  exportGerber,
  exportDrill,
  
  // Utilities
  mmToMils,
  milsToMm,
};
