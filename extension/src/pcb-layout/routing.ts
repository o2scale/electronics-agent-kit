/**
 * PCB Trace Routing
 * 
 * Basic routing helpers for creating traces and vias
 */

import { pcb } from '../pcb';
import {
  Point,
  LayerId,
  Layer,
  DesignRules,
  JLCPCB_STANDARD,
  NetClass,
  DEFAULT_NET_CLASSES,
  TraceSegment,
  Via,
} from './types';

// ============================================================================
// NET CLASS MANAGEMENT
// ============================================================================

/**
 * Find the net class for a given net name
 */
export function getNetClass(
  netName: string,
  netClasses: NetClass[] = DEFAULT_NET_CLASSES
): NetClass {
  // Check each class for pattern match
  for (const nc of netClasses) {
    if (nc.name === 'Default') continue;  // Skip default, check last
    
    for (const pattern of nc.patterns) {
      if (matchPattern(netName, pattern)) {
        return nc;
      }
    }
  }
  
  // Return default class
  return netClasses.find(nc => nc.name === 'Default') || netClasses[0];
}

/**
 * Simple pattern matching with wildcards
 */
function matchPattern(name: string, pattern: string): boolean {
  if (pattern === '*') return true;
  
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$', 'i');
  return regex.test(name);
}

// ============================================================================
// BASIC ROUTING
// ============================================================================

/**
 * Create a straight trace between two points
 */
export async function routeStraight(
  start: Point,
  end: Point,
  net: string,
  layer: LayerId = Layer.TOP,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string | undefined> {
  const netClass = getNetClass(net);
  const width = netClass.traceWidth || rules.defaultTraceWidth;
  
  return pcb.createTrace(start.x, start.y, end.x, end.y, width, layer, net);
}

/**
 * Create an L-shaped route (horizontal then vertical)
 */
export async function routeL(
  start: Point,
  end: Point,
  net: string,
  layer: LayerId = Layer.TOP,
  horizontalFirst: boolean = true,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string[]> {
  const netClass = getNetClass(net);
  const width = netClass.traceWidth || rules.defaultTraceWidth;
  const traceIds: string[] = [];
  
  if (start.x === end.x || start.y === end.y) {
    // Already a straight line
    const id = await pcb.createTrace(start.x, start.y, end.x, end.y, width, layer, net);
    if (id) traceIds.push(id);
    return traceIds;
  }
  
  // L-shaped route
  let corner: Point;
  
  if (horizontalFirst) {
    corner = { x: end.x, y: start.y };
  } else {
    corner = { x: start.x, y: end.y };
  }
  
  // First segment
  const id1 = await pcb.createTrace(start.x, start.y, corner.x, corner.y, width, layer, net);
  if (id1) traceIds.push(id1);
  
  // Second segment
  const id2 = await pcb.createTrace(corner.x, corner.y, end.x, end.y, width, layer, net);
  if (id2) traceIds.push(id2);
  
  return traceIds;
}

/**
 * Create a 45-degree route (Manhattan + diagonal)
 */
export async function route45(
  start: Point,
  end: Point,
  net: string,
  layer: LayerId = Layer.TOP,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string[]> {
  const netClass = getNetClass(net);
  const width = netClass.traceWidth || rules.defaultTraceWidth;
  const traceIds: string[] = [];
  
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  
  if (absDx === 0 || absDy === 0) {
    // Straight line
    const id = await pcb.createTrace(start.x, start.y, end.x, end.y, width, layer, net);
    if (id) traceIds.push(id);
    return traceIds;
  }
  
  // Calculate 45-degree portion
  const diagonalLength = Math.min(absDx, absDy);
  const diagDx = (dx > 0 ? 1 : -1) * diagonalLength;
  const diagDy = (dy > 0 ? 1 : -1) * diagonalLength;
  
  // Determine which segment comes first
  if (absDx > absDy) {
    // Horizontal, then diagonal
    const mid1 = { x: start.x + (dx - diagDx), y: start.y };
    const mid2 = { x: end.x, y: end.y };
    
    const id1 = await pcb.createTrace(start.x, start.y, mid1.x, mid1.y, width, layer, net);
    if (id1) traceIds.push(id1);
    
    const id2 = await pcb.createTrace(mid1.x, mid1.y, mid2.x, mid2.y, width, layer, net);
    if (id2) traceIds.push(id2);
  } else {
    // Vertical, then diagonal
    const mid1 = { x: start.x, y: start.y + (dy - diagDy) };
    
    const id1 = await pcb.createTrace(start.x, start.y, mid1.x, mid1.y, width, layer, net);
    if (id1) traceIds.push(id1);
    
    const id2 = await pcb.createTrace(mid1.x, mid1.y, end.x, end.y, width, layer, net);
    if (id2) traceIds.push(id2);
  }
  
  return traceIds;
}

// ============================================================================
// VIA OPERATIONS
// ============================================================================

/**
 * Create a via at a point
 */
export async function createVia(
  point: Point,
  net: string,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string | undefined> {
  const netClass = getNetClass(net);
  
  return pcb.createVia(
    point.x,
    point.y,
    netClass.viaDrill || rules.defaultViaDrill,
    netClass.viaDiameter || rules.defaultViaDiameter,
    net
  );
}

/**
 * Route between layers with via
 */
export async function routeWithVia(
  start: Point,
  end: Point,
  net: string,
  startLayer: LayerId = Layer.TOP,
  endLayer: LayerId = Layer.BOTTOM,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<{ traces: string[]; via: string | undefined }> {
  // Place via at midpoint
  const viaPoint: Point = {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
  };
  
  const traces: string[] = [];
  
  // Route on start layer to via
  const startTraces = await routeL(start, viaPoint, net, startLayer, true, rules);
  traces.push(...startTraces);
  
  // Create via
  const viaId = await createVia(viaPoint, net, rules);
  
  // Route on end layer from via
  const endTraces = await routeL(viaPoint, end, net, endLayer, true, rules);
  traces.push(...endTraces);
  
  return { traces, via: viaId };
}

// ============================================================================
// ESCAPE ROUTING
// ============================================================================

/**
 * Create escape routes from a component's pads
 * Useful for BGA or dense IC routing
 */
export async function escapeRoute(
  centerPoint: Point,
  padPoints: Point[],
  direction: 'up' | 'down' | 'left' | 'right',
  escapeDistance: number,
  nets: string[],
  layer: LayerId = Layer.TOP,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string[]> {
  const traceIds: string[] = [];
  
  for (let i = 0; i < padPoints.length; i++) {
    const pad = padPoints[i];
    const net = nets[i] || 'UNCONNECTED';
    
    let escapePoint: Point;
    
    switch (direction) {
      case 'up':
        escapePoint = { x: pad.x, y: pad.y - escapeDistance };
        break;
      case 'down':
        escapePoint = { x: pad.x, y: pad.y + escapeDistance };
        break;
      case 'left':
        escapePoint = { x: pad.x - escapeDistance, y: pad.y };
        break;
      case 'right':
        escapePoint = { x: pad.x + escapeDistance, y: pad.y };
        break;
    }
    
    const traceId = await routeStraight(pad, escapePoint, net, layer, rules);
    if (traceId) traceIds.push(traceId);
  }
  
  return traceIds;
}

// ============================================================================
// POWER ROUTING
// ============================================================================

/**
 * Create a power bus trace
 */
export async function createPowerBus(
  points: Point[],
  net: string,
  layer: LayerId = Layer.TOP,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string[]> {
  const traceIds: string[] = [];
  const width = rules.powerTraceWidth;
  
  for (let i = 0; i < points.length - 1; i++) {
    const id = await pcb.createTrace(
      points[i].x,
      points[i].y,
      points[i + 1].x,
      points[i + 1].y,
      width,
      layer,
      net
    );
    
    if (id) traceIds.push(id);
  }
  
  return traceIds;
}

/**
 * Create star-point power distribution
 * Routes from a central point to multiple destinations
 */
export async function createStarPower(
  center: Point,
  destinations: Point[],
  net: string,
  layer: LayerId = Layer.TOP,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<string[]> {
  const traceIds: string[] = [];
  
  for (const dest of destinations) {
    const traces = await routeL(center, dest, net, layer, true, rules);
    traceIds.push(...traces);
  }
  
  return traceIds;
}

// ============================================================================
// DIFFERENTIAL PAIRS
// ============================================================================

/**
 * Route a differential pair
 */
export async function routeDifferentialPair(
  startP: Point,
  startN: Point,
  endP: Point,
  endN: Point,
  netP: string,
  netN: string,
  layer: LayerId = Layer.TOP,
  rules: DesignRules = JLCPCB_STANDARD
): Promise<{ positive: string[]; negative: string[] }> {
  // Route both traces in parallel
  const positive = await route45(startP, endP, netP, layer, rules);
  const negative = await route45(startN, endN, netN, layer, rules);
  
  return { positive, negative };
}

// ============================================================================
// EXPORTS
// ============================================================================

export const routing = {
  getNetClass,
  routeStraight,
  routeL,
  route45,
  createVia,
  routeWithVia,
  escapeRoute,
  createPowerBus,
  createStarPower,
  routeDifferentialPair,
};
