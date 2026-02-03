/**
 * PCB Component Placement
 * 
 * Algorithms for placing components on the PCB
 */

import { pcb } from '../pcb';
import {
  Point,
  Bounds,
  LayerId,
  Layer,
  BoardOutline,
  PlacementGrid,
  DEFAULT_PLACEMENT_GRID,
  mmToMils,
} from './types';

// ============================================================================
// GRID HELPERS
// ============================================================================

/**
 * Snap a value to the nearest grid point
 */
export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Snap a point to the grid
 */
export function snapPointToGrid(point: Point, grid: PlacementGrid): Point {
  if (!grid.snap) return point;
  return {
    x: snapToGrid(point.x, grid.size),
    y: snapToGrid(point.y, grid.size),
  };
}

// ============================================================================
// PLACEMENT ZONES
// ============================================================================

/**
 * Generate placement zones for a board
 * 
 * Divides the board into logical zones:
 * - Left: Power input / regulation
 * - Center: MCU and main logic
 * - Right: Connectors and I/O
 * - Top/Bottom edges: Edge connectors
 */
export function generatePlacementZones(
  outline: BoardOutline,
  margin: number = 100  // 100 mils from edge
): { power: Bounds; mcu: Bounds; io: Bounds; connectors: Bounds } {
  const innerLeft = outline.originX + margin;
  const innerTop = outline.originY + margin;
  const innerRight = outline.originX + outline.width - margin;
  const innerBottom = outline.originY + outline.height - margin;
  
  const thirdWidth = (innerRight - innerLeft) / 3;
  
  return {
    power: {
      left: innerLeft,
      top: innerTop,
      right: innerLeft + thirdWidth,
      bottom: innerBottom,
    },
    mcu: {
      left: innerLeft + thirdWidth,
      top: innerTop,
      right: innerLeft + thirdWidth * 2,
      bottom: innerBottom,
    },
    io: {
      left: innerLeft + thirdWidth * 2,
      top: innerTop,
      right: innerRight,
      bottom: innerBottom,
    },
    connectors: {
      left: innerLeft,
      top: innerTop,
      right: innerRight,
      bottom: innerTop + margin * 2,  // Top edge for connectors
    },
  };
}

// ============================================================================
// COMPONENT PLACEMENT ALGORITHMS
// ============================================================================

/**
 * Calculate center of a bounds
 */
function boundsCenter(bounds: Bounds): Point {
  return {
    x: (bounds.left + bounds.right) / 2,
    y: (bounds.top + bounds.bottom) / 2,
  };
}

/**
 * Simple row-based placement within a zone
 */
export function placeInRows(
  componentIds: string[],
  zone: Bounds,
  spacing: number = 150,  // 150 mils between components
  grid: PlacementGrid = DEFAULT_PLACEMENT_GRID
): Array<{ id: string; x: number; y: number }> {
  const placements: Array<{ id: string; x: number; y: number }> = [];
  
  let x = zone.left + spacing;
  let y = zone.top + spacing;
  const rowHeight = spacing * 2;  // Assume component height
  
  for (const id of componentIds) {
    // Check if we need to wrap to next row
    if (x + spacing > zone.right) {
      x = zone.left + spacing;
      y += rowHeight;
    }
    
    // Check if we've exceeded the zone
    if (y + spacing > zone.bottom) {
      eda.sys_Log.warn(`Zone overflow for component ${id}`);
    }
    
    const snapped = snapPointToGrid({ x, y }, grid);
    placements.push({ id, x: snapped.x, y: snapped.y });
    
    x += spacing * 2;  // Move to next column
  }
  
  return placements;
}

/**
 * Center a single component in a zone
 */
export function placeInCenter(
  componentId: string,
  zone: Bounds,
  grid: PlacementGrid = DEFAULT_PLACEMENT_GRID
): { id: string; x: number; y: number } {
  const center = boundsCenter(zone);
  const snapped = snapPointToGrid(center, grid);
  return { id: componentId, x: snapped.x, y: snapped.y };
}

/**
 * Place components around a central component (e.g., decoupling caps around MCU)
 */
export function placeAround(
  centerPoint: Point,
  componentIds: string[],
  radius: number = 200,
  grid: PlacementGrid = DEFAULT_PLACEMENT_GRID
): Array<{ id: string; x: number; y: number }> {
  const placements: Array<{ id: string; x: number; y: number }> = [];
  const angleStep = (2 * Math.PI) / componentIds.length;
  
  for (let i = 0; i < componentIds.length; i++) {
    const angle = i * angleStep - Math.PI / 2;  // Start from top
    const x = centerPoint.x + radius * Math.cos(angle);
    const y = centerPoint.y + radius * Math.sin(angle);
    
    const snapped = snapPointToGrid({ x, y }, grid);
    placements.push({ id: componentIds[i], x: snapped.x, y: snapped.y });
  }
  
  return placements;
}

/**
 * Place components along an edge (for connectors)
 */
export function placeAlongEdge(
  componentIds: string[],
  edge: 'top' | 'bottom' | 'left' | 'right',
  zone: Bounds,
  margin: number = 100,
  spacing: number = 300,
  grid: PlacementGrid = DEFAULT_PLACEMENT_GRID
): Array<{ id: string; x: number; y: number; rotation: number }> {
  const placements: Array<{ id: string; x: number; y: number; rotation: number }> = [];
  
  let startX: number, startY: number, dx: number, dy: number, rotation: number;
  
  switch (edge) {
    case 'top':
      startX = zone.left + margin;
      startY = zone.top + margin;
      dx = spacing;
      dy = 0;
      rotation = 0;
      break;
    case 'bottom':
      startX = zone.left + margin;
      startY = zone.bottom - margin;
      dx = spacing;
      dy = 0;
      rotation = 180;
      break;
    case 'left':
      startX = zone.left + margin;
      startY = zone.top + margin;
      dx = 0;
      dy = spacing;
      rotation = 90;
      break;
    case 'right':
      startX = zone.right - margin;
      startY = zone.top + margin;
      dx = 0;
      dy = spacing;
      rotation = 270;
      break;
  }
  
  for (let i = 0; i < componentIds.length; i++) {
    const x = startX + dx * i;
    const y = startY + dy * i;
    const snapped = snapPointToGrid({ x, y }, grid);
    
    placements.push({
      id: componentIds[i],
      x: snapped.x,
      y: snapped.y,
      rotation,
    });
  }
  
  return placements;
}

// ============================================================================
// APPLY PLACEMENTS
// ============================================================================

/**
 * Apply calculated placements to PCB components
 */
export async function applyPlacements(
  placements: Array<{ id: string; x: number; y: number; rotation?: number }>
): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;
  
  for (const placement of placements) {
    try {
      const result = await pcb.moveComponent(
        placement.id,
        placement.x,
        placement.y,
        placement.rotation
      );
      
      if (result) {
        success++;
      } else {
        failed++;
      }
    } catch (error) {
      failed++;
      eda.sys_Log.error(`Failed to place ${placement.id}: ${error}`);
    }
  }
  
  return { success, failed };
}

// ============================================================================
// AUTO-PLACEMENT
// ============================================================================

/**
 * Categorize components by type based on designator prefix
 */
export function categorizeComponents(
  components: Array<{ primitiveId: string; designator: string }>
): {
  mcus: string[];
  connectors: string[];
  passives: string[];
  power: string[];
  other: string[];
} {
  const result = {
    mcus: [] as string[],
    connectors: [] as string[],
    passives: [] as string[],
    power: [] as string[],
    other: [] as string[],
  };
  
  for (const comp of components) {
    const prefix = comp.designator.replace(/[0-9]/g, '').toUpperCase();
    
    switch (prefix) {
      case 'U':
        // Check if it's a regulator or MCU
        result.mcus.push(comp.primitiveId);
        break;
      case 'J':
      case 'P':
      case 'CN':
        result.connectors.push(comp.primitiveId);
        break;
      case 'R':
      case 'C':
      case 'L':
        result.passives.push(comp.primitiveId);
        break;
      case 'D':
      case 'Q':
        result.power.push(comp.primitiveId);
        break;
      default:
        result.other.push(comp.primitiveId);
    }
  }
  
  return result;
}

/**
 * Auto-place all components on the board
 * 
 * Strategy:
 * 1. Place connectors along edges
 * 2. Place MCUs in center
 * 3. Place passives around MCUs
 * 4. Place remaining components in available space
 */
export async function autoPlaceComponents(
  outline: BoardOutline
): Promise<{ success: number; failed: number; total: number }> {
  eda.sys_Log.info('Starting auto-placement...');
  
  // Get all components
  const components = await pcb.getAllComponents();
  eda.sys_Log.info(`Found ${components.length} components`);
  
  if (components.length === 0) {
    return { success: 0, failed: 0, total: 0 };
  }
  
  // Generate zones
  const zones = generatePlacementZones(outline);
  
  // Categorize components
  const categorized = categorizeComponents(components);
  eda.sys_Log.info(`MCUs: ${categorized.mcus.length}, Connectors: ${categorized.connectors.length}, Passives: ${categorized.passives.length}`);
  
  const allPlacements: Array<{ id: string; x: number; y: number; rotation?: number }> = [];
  
  // 1. Place connectors along top edge
  if (categorized.connectors.length > 0) {
    const connectorPlacements = placeAlongEdge(
      categorized.connectors,
      'top',
      zones.connectors
    );
    allPlacements.push(...connectorPlacements);
  }
  
  // 2. Place MCUs in center zone
  if (categorized.mcus.length > 0) {
    const mcuPlacements = placeInRows(
      categorized.mcus,
      zones.mcu,
      400  // Larger spacing for MCUs
    );
    allPlacements.push(...mcuPlacements);
  }
  
  // 3. Place passives in remaining zones
  if (categorized.passives.length > 0) {
    const passivePlacements = placeInRows(
      categorized.passives,
      zones.io,
      120  // Tighter spacing for passives
    );
    allPlacements.push(...passivePlacements);
  }
  
  // 4. Place power components in power zone
  if (categorized.power.length > 0) {
    const powerPlacements = placeInRows(
      categorized.power,
      zones.power,
      200
    );
    allPlacements.push(...powerPlacements);
  }
  
  // 5. Place remaining components
  if (categorized.other.length > 0) {
    const otherPlacements = placeInRows(
      categorized.other,
      zones.io,
      150
    );
    allPlacements.push(...otherPlacements);
  }
  
  // Apply all placements
  const result = await applyPlacements(allPlacements);
  
  eda.sys_Log.info(`Placement complete: ${result.success} succeeded, ${result.failed} failed`);
  
  return { ...result, total: components.length };
}

// ============================================================================
// EXPORTS
// ============================================================================

export const placement = {
  snapToGrid,
  snapPointToGrid,
  generatePlacementZones,
  placeInRows,
  placeInCenter,
  placeAround,
  placeAlongEdge,
  applyPlacements,
  categorizeComponents,
  autoPlaceComponents,
};
