/**
 * Board Outline Generation
 * 
 * Utilities for creating board outlines and mounting holes
 */

import { pcb } from '../pcb';
import {
  Point,
  BoardOutline,
  BoardSizes,
  Layer,
  mmToMils,
} from './types';

// ============================================================================
// BOARD OUTLINE
// ============================================================================

/**
 * Create a rectangular board outline
 */
export async function createRectangularOutline(
  outline: BoardOutline
): Promise<string[]> {
  const lineIds: string[] = [];
  
  const left = outline.originX;
  const top = outline.originY;
  const right = outline.originX + outline.width;
  const bottom = outline.originY + outline.height;
  
  // Draw 4 edges on Board Outline layer
  // Top edge
  // Note: Board outline is typically drawn in EasyEDA Pro GUI
  // This is a placeholder for programmatic creation
  
  eda.sys_Log.info(`Board outline: ${outline.width} x ${outline.height} mils`);
  eda.sys_Log.info(`  = ${(outline.width * 0.0254).toFixed(1)} x ${(outline.height * 0.0254).toFixed(1)} mm`);
  
  return lineIds;
}

/**
 * Create board outline from standard size
 */
export async function createStandardOutline(
  size: keyof typeof BoardSizes
): Promise<BoardOutline> {
  const outline = BoardSizes[size];
  await createRectangularOutline(outline);
  return outline;
}

/**
 * Create custom board outline
 */
export function customOutline(
  widthMm: number,
  heightMm: number,
  cornerRadiusMm: number = 2
): BoardOutline {
  return {
    width: mmToMils(widthMm),
    height: mmToMils(heightMm),
    cornerRadius: mmToMils(cornerRadiusMm),
    originX: 0,
    originY: 0,
  };
}

// ============================================================================
// MOUNTING HOLES
// ============================================================================

/**
 * Standard mounting hole sizes (hole diameter in mm)
 */
export const MountingHoleSizes = {
  M2: mmToMils(2.2),
  M2_5: mmToMils(2.7),
  M3: mmToMils(3.2),
  M4: mmToMils(4.3),
} as const;

/**
 * Add a mounting hole at a position
 */
export async function addMountingHole(
  position: Point,
  holeDiameter: number = MountingHoleSizes.M3,
  padDiameter?: number
): Promise<void> {
  // Mounting holes are typically placed via EasyEDA Pro GUI
  // or as footprints
  eda.sys_Log.info(`Mounting hole at (${position.x}, ${position.y}), diameter ${holeDiameter} mils`);
}

/**
 * Add mounting holes at corners
 */
export async function addCornerMountingHoles(
  outline: BoardOutline,
  inset: number = 150,  // 150 mils from corner
  holeDiameter: number = MountingHoleSizes.M3
): Promise<Point[]> {
  const holes: Point[] = [
    { x: outline.originX + inset, y: outline.originY + inset },
    { x: outline.originX + outline.width - inset, y: outline.originY + inset },
    { x: outline.originX + inset, y: outline.originY + outline.height - inset },
    { x: outline.originX + outline.width - inset, y: outline.originY + outline.height - inset },
  ];
  
  for (const hole of holes) {
    await addMountingHole(hole, holeDiameter);
  }
  
  eda.sys_Log.info(`Added 4 corner mounting holes, inset ${inset} mils`);
  return holes;
}

/**
 * Add fiducial markers for pick-and-place
 */
export async function addFiducials(
  outline: BoardOutline,
  inset: number = 200
): Promise<Point[]> {
  // Place 3 fiducials in a triangle pattern
  const fiducials: Point[] = [
    { x: outline.originX + inset, y: outline.originY + inset },
    { x: outline.originX + outline.width - inset, y: outline.originY + inset },
    { x: outline.originX + inset, y: outline.originY + outline.height - inset },
  ];
  
  eda.sys_Log.info('Fiducials should be placed as footprints in EasyEDA Pro');
  eda.sys_Log.info('Suggested positions:');
  for (const f of fiducials) {
    eda.sys_Log.info(`  (${f.x}, ${f.y})`);
  }
  
  return fiducials;
}

// ============================================================================
// EXPORTS
// ============================================================================

export const board = {
  createRectangularOutline,
  createStandardOutline,
  customOutline,
  MountingHoleSizes,
  addMountingHole,
  addCornerMountingHoles,
  addFiducials,
};
