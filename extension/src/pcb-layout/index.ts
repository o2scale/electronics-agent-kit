/**
 * PCB Layout Module
 * 
 * Comprehensive PCB layout generation utilities
 */

// Types and constants
export * from './types';

// Board outline and mounting
export { board } from './board';

// Component placement
export { placement } from './placement';

// Trace routing
export { routing } from './routing';

// Copper pours
export { pours } from './pours';

// ============================================================================
// QUICK ACCESS FUNCTIONS
// ============================================================================

import { BoardOutline, BoardSizes, JLCPCB_STANDARD, Layer } from './types';
import { placement } from './placement';
import { pours } from './pours';
import { board } from './board';

/**
 * Quick setup for a new 2-layer PCB
 * 
 * 1. Creates board outline
 * 2. Adds mounting holes
 * 3. Auto-places components
 * 4. Creates ground pour on bottom
 */
export async function quickSetup2Layer(
  outline: BoardOutline = BoardSizes.MEDIUM
): Promise<void> {
  eda.sys_Log.info('=== Quick Setup: 2-Layer PCB ===');
  
  // 1. Board outline
  eda.sys_Log.info('Creating board outline...');
  await board.createRectangularOutline(outline);
  
  // 2. Mounting holes
  eda.sys_Log.info('Adding mounting holes...');
  await board.addCornerMountingHoles(outline);
  
  // 3. Auto-place components
  eda.sys_Log.info('Auto-placing components...');
  const placeResult = await placement.autoPlaceComponents(outline);
  eda.sys_Log.info(`  Placed ${placeResult.success} of ${placeResult.total} components`);
  
  // 4. Ground pour on bottom
  eda.sys_Log.info('Creating ground pour...');
  await pours.createGroundPour(outline, Layer.BOTTOM);
  
  eda.sys_Log.info('=== Quick Setup Complete ===');
}

/**
 * Quick setup for a new 4-layer PCB
 * 
 * 1. Creates board outline
 * 2. Adds mounting holes
 * 3. Auto-places components
 * 4. Creates GND pour on layer 2
 * 5. Creates power pour on layer 3
 */
export async function quickSetup4Layer(
  outline: BoardOutline = BoardSizes.MEDIUM,
  powerNet: string = '3V3'
): Promise<void> {
  eda.sys_Log.info('=== Quick Setup: 4-Layer PCB ===');
  
  // 1. Board outline
  eda.sys_Log.info('Creating board outline...');
  await board.createRectangularOutline(outline);
  
  // 2. Mounting holes
  eda.sys_Log.info('Adding mounting holes...');
  await board.addCornerMountingHoles(outline);
  
  // 3. Auto-place components
  eda.sys_Log.info('Auto-placing components...');
  const placeResult = await placement.autoPlaceComponents(outline);
  eda.sys_Log.info(`  Placed ${placeResult.success} of ${placeResult.total} components`);
  
  // 4 & 5. Create inner layer pours
  eda.sys_Log.info('Creating inner layer pours...');
  await pours.create4LayerPours(outline, powerNet);
  
  eda.sys_Log.info('=== Quick Setup Complete ===');
}

/**
 * Add via stitching around the board
 */
export async function addViaStitching(
  outline: BoardOutline,
  spacing: number = 200
): Promise<void> {
  eda.sys_Log.info('Adding via stitching...');
  
  const margin = 100;
  const bounds = {
    left: outline.originX + margin,
    top: outline.originY + margin,
    right: outline.originX + outline.width - margin,
    bottom: outline.originY + outline.height - margin,
  };
  
  const vias = await pours.createViaStitching(bounds, spacing);
  eda.sys_Log.info(`Created ${vias.length} stitching vias`);
}

// ============================================================================
// PCB LAYOUT OBJECT
// ============================================================================

export const pcbLayout = {
  // Modules
  board,
  placement,
  routing,
  pours,
  
  // Quick setup
  quickSetup2Layer,
  quickSetup4Layer,
  addViaStitching,
  
  // Constants
  BoardSizes,
  Layer,
  JLCPCB_STANDARD,
};
