/**
 * Electronics Agent Kit - EasyEDA Pro Extension
 * 
 * Main entry point for the extension. Provides commands and utilities
 * for AI-assisted electronics design.
 */

import { schematic } from './schematic';
import { pcb } from './pcb';
import { library } from './library';
import * as templates from './templates';
import { pcbLayout } from './pcb-layout';
import { manufacturing } from './manufacturing';
import { examples } from './examples';

// Extension version
const VERSION = '0.5.0';

/**
 * Extension activation - called when EasyEDA Pro loads the extension
 */
export function activate(): void {
  eda.sys_Log.info(`Electronics Agent Kit v${VERSION} activated`);
  eda.sys_Log.info('Commands available: eak.placeComponent, eak.placeWire, eak.placePowerSymbol');
  
  // Register commands
  registerCommands();
  
  eda.sys_Dialog.showInformationMessage(
    `Electronics Agent Kit v${VERSION} loaded successfully!`,
    'EAK'
  );
}

/**
 * Extension deactivation - called when extension is disabled
 */
export function deactivate(): void {
  eda.sys_Log.info('Electronics Agent Kit deactivated');
}

/**
 * Register all extension commands
 */
function registerCommands(): void {
  // Commands will be registered via extension.json
  // This function can be used for additional runtime setup
}

// ============================================================================
// EXPORTED API - For use by AI agents
// ============================================================================

/**
 * Schematic operations
 */
export { schematic };

/**
 * PCB operations
 */
export { pcb };

/**
 * Library/component search
 */
export { library };

/**
 * Template system for subcircuit assembly
 */
export { templates };

/**
 * PCB layout utilities
 */
export { pcbLayout };

/**
 * Manufacturing export and validation
 */
export { manufacturing };

/**
 * Complete project examples
 */
export { examples };

// ============================================================================
// QUICK COMMANDS - For interactive use
// ============================================================================

/**
 * Place a component by LCSC part number
 * @param lcscPart - LCSC part number (e.g., 'C25804')
 * @param x - X coordinate (schematic units, 100 = 1 inch)
 * @param y - Y coordinate
 * @param rotation - Rotation in degrees (0, 90, 180, 270)
 */
export async function placeComponentByLCSC(
  lcscPart: string,
  x: number,
  y: number,
  rotation: number = 0
): Promise<string | undefined> {
  return schematic.placeComponentByLCSC(lcscPart, x, y, rotation);
}

/**
 * Place a power or ground symbol
 * @param type - 'Power' | 'Ground' | 'AnalogGround'
 * @param netName - Net name (e.g., 'VCC', 'GND', '3V3')
 * @param x - X coordinate
 * @param y - Y coordinate
 */
export async function placePowerSymbol(
  type: 'Power' | 'Ground' | 'AnalogGround',
  netName: string,
  x: number,
  y: number
): Promise<string | undefined> {
  return schematic.placePowerSymbol(type, netName, x, y);
}

/**
 * Draw a wire between points
 * @param points - Array of coordinates [x1, y1, x2, y2, ...]
 * @param netName - Optional net name
 */
export async function placeWire(
  points: number[],
  netName?: string
): Promise<string | undefined> {
  return schematic.placeWire(points, netName);
}

/**
 * Search for components in LCSC library
 * @param keyword - Search term
 * @param limit - Max results to return
 */
export async function searchComponents(
  keyword: string,
  limit: number = 10
): Promise<void> {
  const results = await library.search(keyword, limit);
  
  eda.sys_Log.info(`Found ${results.length} components for "${keyword}":`);
  for (const comp of results) {
    eda.sys_Log.info(`  ${comp.name} - ${comp.supplierId || 'No LCSC'}`);
  }
}

/**
 * Run ERC check on current schematic
 */
export async function runERC(): Promise<void> {
  await schematic.runERC();
}

/**
 * Run DRC check on current PCB
 */
export async function runDRC(): Promise<void> {
  await pcb.runDRC();
}

/**
 * Show extension status
 */
export function showStatus(): void {
  eda.sys_Dialog.showInformationMessage(
    `Electronics Agent Kit v${VERSION}\n\n` +
    `Schematic Commands:\n` +
    `- placeComponentByLCSC(lcsc, x, y)\n` +
    `- placePowerSymbol(type, net, x, y)\n` +
    `- placeWire(points, net)\n` +
    `- runERC()\n\n` +
    `Template Commands:\n` +
    `- listTemplates()\n` +
    `- placeTemplate(id, x, y)\n` +
    `- createESP32DevBoard()\n\n` +
    `PCB Layout Commands:\n` +
    `- quickSetup2Layer()\n` +
    `- quickSetup4Layer()\n` +
    `- autoPlaceComponents()\n` +
    `- runDRC()\n\n` +
    `Manufacturing Commands:\n` +
    `- exportJlcpcbPackage(name)\n` +
    `- validateForManufacturing()\n` +
    `- exportGerber() / exportBom() / exportCpl()`,
    'EAK Status'
  );
}

// ============================================================================
// EXAMPLE USAGE
// ============================================================================

/**
 * Example: Create a simple ESP32 circuit
 * 
 * Call this function to see the extension in action:
 * ```
 * await createExampleCircuit();
 * ```
 */
export async function createExampleCircuit(): Promise<void> {
  eda.sys_Log.info('Creating example ESP32 circuit...');
  
  try {
    // 1. Place ESP32 module
    const esp32 = await schematic.placeComponentByLCSC('C2913202', 2000, 1500);
    if (!esp32) {
      eda.sys_Log.error('Failed to place ESP32');
      return;
    }
    eda.sys_Log.info('Placed ESP32-S3-WROOM-1');
    
    // 2. Place decoupling capacitor
    const cap = await schematic.placeComponentByLCSC('C1525', 1600, 1300);
    if (cap) {
      eda.sys_Log.info('Placed 100nF decoupling cap');
    }
    
    // 3. Place power symbols
    await schematic.placePowerSymbol('Power', '3V3', 1600, 1100);
    await schematic.placePowerSymbol('Ground', 'GND', 1600, 1700);
    eda.sys_Log.info('Placed power symbols');
    
    // 4. Draw wires
    await schematic.placeWire([1600, 1200, 1600, 1250], '3V3');
    await schematic.placeWire([1600, 1350, 1600, 1600], 'GND');
    eda.sys_Log.info('Drew power wires');
    
    // 5. Save
    await eda.sch_Document.save();
    
    eda.sys_Dialog.showInformationMessage(
      'Example circuit created!\n\n' +
      'Components placed:\n' +
      '- ESP32-S3-WROOM-1\n' +
      '- 100nF decoupling capacitor\n' +
      '- 3V3 and GND power symbols',
      'EAK Example'
    );
    
  } catch (error) {
    eda.sys_Log.error(`Error creating example: ${error}`);
  }
}

// ============================================================================
// TEMPLATE-BASED EXAMPLES
// ============================================================================

/**
 * Create ESP32 dev board using template system
 * 
 * This assembles a complete dev board from subcircuit templates:
 * - USB-C power input
 * - 3.3V LDO regulator  
 * - ESP32-S3 with support circuits
 * - Status LED
 * - Boot button
 * - I2C connector
 */
export async function createESP32DevBoard(): Promise<void> {
  return templates.createESP32DevBoard();
}

/**
 * Create minimal blinky circuit using templates
 */
export async function createMinimalBlinky(): Promise<void> {
  return templates.createMinimalBlinky();
}

/**
 * Show available templates
 */
export function listTemplates(): void {
  templates.logTemplates();
}

/**
 * Place a single template
 * @param templateId - Template ID (use listTemplates() to see options)
 * @param x - X position
 * @param y - Y position
 */
export async function placeTemplate(
  templateId: string,
  x: number,
  y: number
): Promise<void> {
  const result = await templates.placeTemplate(templateId, x, y);
  
  if (result.success) {
    eda.sys_Log.info(`Template placed: ${result.componentIds.length} components`);
  } else {
    eda.sys_Log.error(`Failed: ${result.errors.join(', ')}`);
  }
}

// ============================================================================
// MANUFACTURING COMMANDS
// ============================================================================

/**
 * Export complete JLCPCB manufacturing package
 * Generates Gerber, BOM, and CPL files ready for upload
 * 
 * @param projectName - Name for output files
 */
export async function exportJlcpcbPackage(projectName: string): Promise<void> {
  const result = await manufacturing.exportJlcpcbPackage(projectName);
  
  if (result.success) {
    eda.sys_Log.info('JLCPCB package exported successfully');
  } else {
    eda.sys_Log.error(`Export failed: ${result.messages.join(', ')}`);
  }
}

/**
 * Validate design for manufacturing
 * Checks trace widths, clearances, via sizes, etc.
 */
export async function validateForManufacturing(): Promise<boolean> {
  return manufacturing.quickValidate();
}

/**
 * Export Gerber files
 */
export async function exportGerber(): Promise<void> {
  const file = await manufacturing.exportGerber();
  if (file) {
    await eda.sys_FileSystem.saveFile(file, 'gerber.zip');
    eda.sys_Log.info('Gerber files exported');
  } else {
    eda.sys_Log.error('Failed to export Gerber');
  }
}

/**
 * Export BOM file
 */
export async function exportBom(): Promise<void> {
  const file = await manufacturing.exportBom();
  if (file) {
    await eda.sys_FileSystem.saveFile(file, 'bom.csv');
    eda.sys_Log.info('BOM exported');
  } else {
    eda.sys_Log.error('Failed to export BOM');
  }
}

/**
 * Export CPL (Pick and Place) file
 */
export async function exportCpl(): Promise<void> {
  const file = await manufacturing.exportCpl();
  if (file) {
    await eda.sys_FileSystem.saveFile(file, 'cpl.csv');
    eda.sys_Log.info('CPL exported');
  } else {
    eda.sys_Log.error('Failed to export CPL');
  }
}
