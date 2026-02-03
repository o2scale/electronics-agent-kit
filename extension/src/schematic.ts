/**
 * Schematic operations for Electronics Agent Kit
 * 
 * Provides high-level functions for schematic manipulation
 */

// ============================================================================
// COMPONENT PLACEMENT
// ============================================================================

/**
 * Place a component by LCSC part number
 * @param lcscPart - LCSC part number (e.g., 'C25804' for 10k resistor)
 * @param x - X coordinate in schematic units (100 units = 1 inch)
 * @param y - Y coordinate
 * @param rotation - Rotation in degrees (0, 90, 180, 270)
 * @param mirror - Whether to mirror the component
 * @returns Component primitive ID or undefined if failed
 */
export async function placeComponentByLCSC(
  lcscPart: string,
  x: number,
  y: number,
  rotation: number = 0,
  mirror: boolean = false
): Promise<string | undefined> {
  try {
    // Search for the component by LCSC part number
    const results = await eda.lib_Device.search(lcscPart);
    
    if (!results || results.length === 0) {
      eda.sys_Log.error(`Component not found: ${lcscPart}`);
      return undefined;
    }
    
    // Use first matching result
    const device = results[0];
    
    // Place the component
    const component = await eda.sch_PrimitiveComponent.create(
      { libraryUuid: device.libraryUuid, uuid: device.uuid },
      x,
      y,
      undefined,  // subPartName
      rotation,
      mirror,
      true,       // addIntoBom
      true        // addIntoPcb
    );
    
    if (!component) {
      eda.sys_Log.error(`Failed to place component: ${lcscPart}`);
      return undefined;
    }
    
    eda.sys_Log.info(`Placed ${device.name} (${lcscPart}) at (${x}, ${y})`);
    return component.primitiveId;
    
  } catch (error) {
    eda.sys_Log.error(`Error placing component ${lcscPart}: ${error}`);
    return undefined;
  }
}

/**
 * Place a component by device info (from library search)
 * @param device - Device info from library search
 * @param x - X coordinate
 * @param y - Y coordinate
 * @param rotation - Rotation in degrees
 * @param mirror - Whether to mirror
 * @returns Component primitive ID or undefined
 */
export async function placeComponent(
  device: { libraryUuid: string; uuid: string },
  x: number,
  y: number,
  rotation: number = 0,
  mirror: boolean = false
): Promise<string | undefined> {
  try {
    const component = await eda.sch_PrimitiveComponent.create(
      device,
      x,
      y,
      undefined,
      rotation,
      mirror,
      true,
      true
    );
    
    return component?.primitiveId;
  } catch (error) {
    eda.sys_Log.error(`Error placing component: ${error}`);
    return undefined;
  }
}

/**
 * Place a power or ground symbol
 * @param type - Symbol type: 'Power', 'Ground', 'AnalogGround', 'ProtectGround'
 * @param netName - Net name (e.g., 'VCC', 'GND', '3V3', '5V')
 * @param x - X coordinate
 * @param y - Y coordinate
 * @param rotation - Rotation (default 0)
 * @returns Component primitive ID or undefined
 */
export async function placePowerSymbol(
  type: 'Power' | 'Ground' | 'AnalogGround' | 'ProtectGround',
  netName: string,
  x: number,
  y: number,
  rotation: number = 0
): Promise<string | undefined> {
  try {
    const symbol = await eda.sch_PrimitiveComponent.createNetFlag(
      type,
      netName,
      x,
      y,
      rotation,
      false  // mirror
    );
    
    if (!symbol) {
      eda.sys_Log.error(`Failed to place ${type} symbol for ${netName}`);
      return undefined;
    }
    
    eda.sys_Log.info(`Placed ${type} symbol (${netName}) at (${x}, ${y})`);
    return symbol.primitiveId;
    
  } catch (error) {
    eda.sys_Log.error(`Error placing power symbol: ${error}`);
    return undefined;
  }
}

/**
 * Place a net port (for hierarchical designs)
 * @param direction - Port direction: 'IN', 'OUT', 'BI'
 * @param netName - Net name
 * @param x - X coordinate
 * @param y - Y coordinate
 * @param rotation - Rotation
 * @returns Port primitive ID or undefined
 */
export async function placeNetPort(
  direction: 'IN' | 'OUT' | 'BI',
  netName: string,
  x: number,
  y: number,
  rotation: number = 0
): Promise<string | undefined> {
  try {
    const port = await eda.sch_PrimitiveComponent.createNetPort(
      direction,
      netName,
      x,
      y,
      rotation,
      false
    );
    
    return port?.primitiveId;
  } catch (error) {
    eda.sys_Log.error(`Error placing net port: ${error}`);
    return undefined;
  }
}

// ============================================================================
// WIRE OPERATIONS
// ============================================================================

/**
 * Place a wire (single or multi-segment)
 * @param points - Array of coordinates: [x1, y1, x2, y2, ...] or [[x1,y1,x2,y2], ...]
 * @param netName - Optional net name
 * @param color - Optional wire color
 * @returns Wire primitive ID or undefined
 */
export async function placeWire(
  points: number[] | number[][],
  netName?: string,
  color?: string
): Promise<string | undefined> {
  try {
    const wire = await eda.sch_PrimitiveWire.create(
      points,
      netName,
      color,
      null,  // lineWidth (default)
      null   // lineType (default solid)
    );
    
    if (!wire) {
      eda.sys_Log.error('Failed to place wire');
      return undefined;
    }
    
    const netInfo = netName ? ` (${netName})` : '';
    eda.sys_Log.info(`Placed wire${netInfo}`);
    return wire.primitiveId;
    
  } catch (error) {
    eda.sys_Log.error(`Error placing wire: ${error}`);
    return undefined;
  }
}

/**
 * Connect two points with an L-shaped wire
 * @param x1 - Start X
 * @param y1 - Start Y
 * @param x2 - End X
 * @param y2 - End Y
 * @param netName - Optional net name
 * @param horizontalFirst - If true, go horizontal then vertical (default true)
 * @returns Wire primitive ID or undefined
 */
export async function connectPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  netName?: string,
  horizontalFirst: boolean = true
): Promise<string | undefined> {
  let points: number[];
  
  if (x1 === x2 || y1 === y2) {
    // Direct line
    points = [x1, y1, x2, y2];
  } else if (horizontalFirst) {
    // Go horizontal, then vertical
    points = [x1, y1, x2, y1, x2, y2];
  } else {
    // Go vertical, then horizontal
    points = [x1, y1, x1, y2, x2, y2];
  }
  
  return placeWire(points, netName);
}

// ============================================================================
// TEXT AND ANNOTATIONS
// ============================================================================

/**
 * Add text annotation to schematic
 * @param text - Text content
 * @param x - X coordinate
 * @param y - Y coordinate
 * @param fontSize - Font size (default 10)
 * @param rotation - Rotation in degrees
 * @returns Text primitive ID or undefined
 */
export async function addText(
  text: string,
  x: number,
  y: number,
  fontSize: number = 10,
  rotation: number = 0
): Promise<string | undefined> {
  try {
    const textPrimitive = await eda.sch_PrimitiveText.create(
      text,
      x,
      y,
      fontSize,
      rotation,
      undefined  // color (default)
    );
    
    return textPrimitive?.primitiveId;
  } catch (error) {
    eda.sys_Log.error(`Error adding text: ${error}`);
    return undefined;
  }
}

// ============================================================================
// COMPONENT QUERIES
// ============================================================================

/**
 * Get all components on current schematic page
 * @param allPages - If true, get components from all pages
 * @returns Array of components
 */
export async function getAllComponents(
  allPages: boolean = false
): Promise<any[]> {
  try {
    return await eda.sch_PrimitiveComponent.getAll(undefined, allPages);
  } catch (error) {
    eda.sys_Log.error(`Error getting components: ${error}`);
    return [];
  }
}

/**
 * Get all wires on current schematic page
 * @param netName - Optional filter by net name
 * @returns Array of wires
 */
export async function getAllWires(netName?: string): Promise<any[]> {
  try {
    return await eda.sch_PrimitiveWire.getAll(netName);
  } catch (error) {
    eda.sys_Log.error(`Error getting wires: ${error}`);
    return [];
  }
}

/**
 * Get pins of a component
 * @param componentId - Component primitive ID
 * @returns Array of pins with positions
 */
export async function getComponentPins(componentId: string): Promise<any[]> {
  try {
    const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(componentId);
    return pins || [];
  } catch (error) {
    eda.sys_Log.error(`Error getting pins: ${error}`);
    return [];
  }
}

// ============================================================================
// MODIFICATION
// ============================================================================

/**
 * Move a component to new position
 * @param componentId - Component primitive ID
 * @param x - New X coordinate
 * @param y - New Y coordinate
 */
export async function moveComponent(
  componentId: string,
  x: number,
  y: number
): Promise<boolean> {
  try {
    const result = await eda.sch_PrimitiveComponent.modify(componentId, { x, y });
    return result !== undefined;
  } catch (error) {
    eda.sys_Log.error(`Error moving component: ${error}`);
    return false;
  }
}

/**
 * Set component designator
 * @param componentId - Component primitive ID
 * @param designator - New designator (e.g., 'R1', 'C5', 'U3')
 */
export async function setDesignator(
  componentId: string,
  designator: string
): Promise<boolean> {
  try {
    const result = await eda.sch_PrimitiveComponent.modify(componentId, { designator });
    return result !== undefined;
  } catch (error) {
    eda.sys_Log.error(`Error setting designator: ${error}`);
    return false;
  }
}

/**
 * Delete components
 * @param componentIds - Array of component IDs to delete
 */
export async function deleteComponents(componentIds: string[]): Promise<boolean> {
  try {
    return await eda.sch_PrimitiveComponent.delete(componentIds);
  } catch (error) {
    eda.sys_Log.error(`Error deleting components: ${error}`);
    return false;
  }
}

// ============================================================================
// VERIFICATION
// ============================================================================

/**
 * Run Electrical Rules Check
 * @returns ERC results
 */
export async function runERC(): Promise<any> {
  try {
    eda.sys_Log.info('Running ERC...');
    const results = await eda.sch_Drc.runDrc();
    const errors = await eda.sch_Drc.getDrcResults();
    
    const errorCount = errors?.filter((e: any) => e.severity === 'error').length || 0;
    const warnCount = errors?.filter((e: any) => e.severity === 'warning').length || 0;
    
    eda.sys_Log.info(`ERC complete: ${errorCount} errors, ${warnCount} warnings`);
    
    return { results, errors, errorCount, warnCount };
  } catch (error) {
    eda.sys_Log.error(`Error running ERC: ${error}`);
    return { errors: [], errorCount: 0, warnCount: 0 };
  }
}

// ============================================================================
// DOCUMENT OPERATIONS
// ============================================================================

/**
 * Save current schematic
 */
export async function save(): Promise<boolean> {
  try {
    return await eda.sch_Document.save();
  } catch (error) {
    eda.sys_Log.error(`Error saving schematic: ${error}`);
    return false;
  }
}

/**
 * Check if schematic has unsaved changes
 */
export async function hasUnsavedChanges(): Promise<boolean> {
  try {
    return await eda.sch_Document.hasUnsavedChanges();
  } catch (error) {
    return false;
  }
}

// ============================================================================
// EXPORT MODULE
// ============================================================================

export const schematic = {
  // Component placement
  placeComponentByLCSC,
  placeComponent,
  placePowerSymbol,
  placeNetPort,
  
  // Wire operations
  placeWire,
  connectPoints,
  
  // Text
  addText,
  
  // Queries
  getAllComponents,
  getAllWires,
  getComponentPins,
  
  // Modification
  moveComponent,
  setDesignator,
  deleteComponents,
  
  // Verification
  runERC,
  
  // Document
  save,
  hasUnsavedChanges,
};
