/**
 * Copper Pour Generation
 * 
 * Utilities for creating copper pours (zones) on the PCB
 */

import { pcb } from '../pcb';
import {
  Point,
  Bounds,
  LayerId,
  Layer,
  BoardOutline,
  CopperPour,
  DesignRules,
  JLCPCB_STANDARD,
  mmToMils,
} from './types';

// ============================================================================
// POLYGON HELPERS
// ============================================================================

/**
 * Create a rectangular polygon
 */
export function rectanglePolygon(bounds: Bounds): Point[] {
  return [
    { x: bounds.left, y: bounds.top },
    { x: bounds.right, y: bounds.top },
    { x: bounds.right, y: bounds.bottom },
    { x: bounds.left, y: bounds.bottom },
    { x: bounds.left, y: bounds.top },  // Close the polygon
  ];
}

/**
 * Create a rounded rectangle polygon
 */
export function roundedRectanglePolygon(
  bounds: Bounds,
  cornerRadius: number,
  segments: number = 8
): Point[] {
  const points: Point[] = [];
  
  const r = Math.min(cornerRadius, (bounds.right - bounds.left) / 2, (bounds.bottom - bounds.top) / 2);
  
  // Helper to add arc points
  const addArc = (cx: number, cy: number, startAngle: number, endAngle: number) => {
    for (let i = 0; i <= segments; i++) {
      const angle = startAngle + (endAngle - startAngle) * (i / segments);
      points.push({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      });
    }
  };
  
  // Top-right corner
  addArc(bounds.right - r, bounds.top + r, -Math.PI / 2, 0);
  
  // Bottom-right corner
  addArc(bounds.right - r, bounds.bottom - r, 0, Math.PI / 2);
  
  // Bottom-left corner
  addArc(bounds.left + r, bounds.bottom - r, Math.PI / 2, Math.PI);
  
  // Top-left corner
  addArc(bounds.left + r, bounds.top + r, Math.PI, Math.PI * 3 / 2);
  
  // Close the polygon
  if (points.length > 0) {
    points.push({ ...points[0] });
  }
  
  return points;
}

/**
 * Convert points array to flat coordinate array for API
 */
export function pointsToFlat(points: Point[]): number[] {
  const flat: number[] = [];
  for (const p of points) {
    flat.push(p.x, p.y);
  }
  return flat;
}

/**
 * Inset a polygon by a margin
 */
export function insetPolygon(points: Point[], margin: number): Point[] {
  // Simple inset - just offset rectangular bounds
  // For complex polygons, a proper inset algorithm would be needed
  
  if (points.length < 4) return points;
  
  // Find bounds
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  
  return rectanglePolygon({
    left: minX + margin,
    top: minY + margin,
    right: maxX - margin,
    bottom: maxY - margin,
  });
}

// ============================================================================
// POUR CREATION
// ============================================================================

/**
 * Create a copper pour from a polygon
 */
export async function createPour(
  polygon: Point[],
  net: string,
  layer: LayerId,
  clearance: number = 8  // 8 mils default
): Promise<string | undefined> {
  const flatPolygon = pointsToFlat(polygon);
  return pcb.createPour(flatPolygon, layer, net);
}

/**
 * Create a rectangular pour
 */
export async function createRectangularPour(
  bounds: Bounds,
  net: string,
  layer: LayerId
): Promise<string | undefined> {
  return pcb.createRectangularPour(
    bounds.left,
    bounds.top,
    bounds.right - bounds.left,
    bounds.bottom - bounds.top,
    layer,
    net
  );
}

/**
 * Create a ground pour covering the entire board
 */
export async function createGroundPour(
  outline: BoardOutline,
  layer: LayerId = Layer.BOTTOM,
  margin: number = 20  // 20 mils from edge
): Promise<string | undefined> {
  const bounds: Bounds = {
    left: outline.originX + margin,
    top: outline.originY + margin,
    right: outline.originX + outline.width - margin,
    bottom: outline.originY + outline.height - margin,
  };
  
  eda.sys_Log.info(`Creating GND pour on layer ${layer}`);
  return createRectangularPour(bounds, 'GND', layer);
}

/**
 * Create power pour (typically on inner layer or top)
 */
export async function createPowerPour(
  outline: BoardOutline,
  net: string = 'VCC',
  layer: LayerId = Layer.TOP,
  margin: number = 20
): Promise<string | undefined> {
  const bounds: Bounds = {
    left: outline.originX + margin,
    top: outline.originY + margin,
    right: outline.originX + outline.width - margin,
    bottom: outline.originY + outline.height - margin,
  };
  
  eda.sys_Log.info(`Creating ${net} pour on layer ${layer}`);
  return createRectangularPour(bounds, net, layer);
}

// ============================================================================
// 4-LAYER STACKUP
// ============================================================================

/**
 * Create standard 4-layer stackup pours
 * 
 * Layer 1 (Top): Signals
 * Layer 2: Ground plane
 * Layer 3: Power plane
 * Layer 4 (Bottom): Signals
 */
export async function create4LayerPours(
  outline: BoardOutline,
  powerNet: string = '3V3'
): Promise<{ gnd: string | undefined; power: string | undefined }> {
  // GND on layer 2 (inner 1)
  const gnd = await createGroundPour(outline, Layer.INNER_1);
  
  // Power on layer 3 (inner 2)
  const power = await createPowerPour(outline, powerNet, Layer.INNER_2);
  
  return { gnd, power };
}

/**
 * Create standard 2-layer pours
 * 
 * Top: Signals + partial GND pour
 * Bottom: GND pour (full)
 */
export async function create2LayerPours(
  outline: BoardOutline
): Promise<{ topGnd: string | undefined; bottomGnd: string | undefined }> {
  // Full GND pour on bottom
  const bottomGnd = await createGroundPour(outline, Layer.BOTTOM);
  
  // Partial GND pour on top (could also skip this for signal layer)
  // For now, we'll skip top pour to leave room for signals
  
  return { topGnd: undefined, bottomGnd };
}

// ============================================================================
// KEEP-OUT ZONES
// ============================================================================

/**
 * Create a keep-out zone (pour exclusion)
 * Note: This creates a pour with no net, which acts as exclusion
 */
export async function createKeepOut(
  bounds: Bounds,
  layer: LayerId
): Promise<void> {
  eda.sys_Log.info('Keep-out zones should be created in EasyEDA Pro GUI');
  eda.sys_Log.info(`Suggested bounds: (${bounds.left}, ${bounds.top}) to (${bounds.right}, ${bounds.bottom})`);
}

// ============================================================================
// VIA STITCHING
// ============================================================================

/**
 * Create via stitching pattern to connect ground planes
 */
export async function createViaStitching(
  bounds: Bounds,
  spacing: number = 200,  // 200 mils between vias
  viaHole: number = 12,
  viaDiameter: number = 24,
  net: string = 'GND'
): Promise<string[]> {
  const viaIds: string[] = [];
  
  const startX = bounds.left + spacing / 2;
  const startY = bounds.top + spacing / 2;
  
  let row = 0;
  for (let y = startY; y < bounds.bottom; y += spacing) {
    const offsetX = (row % 2) * (spacing / 2);  // Stagger rows
    
    for (let x = startX + offsetX; x < bounds.right; x += spacing) {
      const viaId = await pcb.createVia(x, y, viaHole, viaDiameter, net);
      if (viaId) viaIds.push(viaId);
    }
    
    row++;
  }
  
  eda.sys_Log.info(`Created ${viaIds.length} stitching vias`);
  return viaIds;
}

/**
 * Create via fence around a sensitive area
 */
export async function createViaFence(
  bounds: Bounds,
  spacing: number = 100,
  viaHole: number = 12,
  viaDiameter: number = 24,
  net: string = 'GND'
): Promise<string[]> {
  const viaIds: string[] = [];
  
  // Top edge
  for (let x = bounds.left; x <= bounds.right; x += spacing) {
    const viaId = await pcb.createVia(x, bounds.top, viaHole, viaDiameter, net);
    if (viaId) viaIds.push(viaId);
  }
  
  // Bottom edge
  for (let x = bounds.left; x <= bounds.right; x += spacing) {
    const viaId = await pcb.createVia(x, bounds.bottom, viaHole, viaDiameter, net);
    if (viaId) viaIds.push(viaId);
  }
  
  // Left edge (excluding corners)
  for (let y = bounds.top + spacing; y < bounds.bottom; y += spacing) {
    const viaId = await pcb.createVia(bounds.left, y, viaHole, viaDiameter, net);
    if (viaId) viaIds.push(viaId);
  }
  
  // Right edge (excluding corners)
  for (let y = bounds.top + spacing; y < bounds.bottom; y += spacing) {
    const viaId = await pcb.createVia(bounds.right, y, viaHole, viaDiameter, net);
    if (viaId) viaIds.push(viaId);
  }
  
  eda.sys_Log.info(`Created ${viaIds.length} fence vias`);
  return viaIds;
}

// ============================================================================
// EXPORTS
// ============================================================================

export const pours = {
  rectanglePolygon,
  roundedRectanglePolygon,
  pointsToFlat,
  insetPolygon,
  createPour,
  createRectangularPour,
  createGroundPour,
  createPowerPour,
  create4LayerPours,
  create2LayerPours,
  createKeepOut,
  createViaStitching,
  createViaFence,
};
