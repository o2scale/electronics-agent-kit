/**
 * Template Placement Engine
 * 
 * Handles placing templates on the schematic and connecting them
 */

import { schematic } from '../schematic';
import {
  SubcircuitTemplate,
  PlacedTemplate,
  PlacementResult,
  TemplateConnection,
  SchematicAssembly,
  AssemblyResult,
  GridSettings,
  DEFAULT_GRID,
} from './types';
import { getTemplate } from './registry';

// ============================================================================
// DESIGNATOR MANAGEMENT
// ============================================================================

let designatorCounters: Record<string, number> = {};

/**
 * Reset designator counters (call before new schematic)
 */
export function resetDesignators(): void {
  designatorCounters = {};
}

/**
 * Get next designator for a prefix
 */
function getNextDesignator(prefix: string): string {
  if (!designatorCounters[prefix]) {
    designatorCounters[prefix] = 1;
  }
  return `${prefix}${designatorCounters[prefix]++}`;
}

// ============================================================================
// SINGLE TEMPLATE PLACEMENT
// ============================================================================

/**
 * Place a single template on the schematic
 * 
 * @param templateId - Template ID from registry
 * @param x - Absolute X position for template origin
 * @param y - Absolute Y position for template origin
 * @param instanceId - Unique instance identifier
 * @param netMapping - Optional net name remapping
 * @returns Placement result
 */
export async function placeTemplate(
  templateId: string,
  x: number,
  y: number,
  instanceId?: string,
  netMapping?: Record<string, string>
): Promise<PlacementResult> {
  const template = getTemplate(templateId);
  
  if (!template) {
    return {
      success: false,
      instanceId: instanceId || templateId,
      componentIds: [],
      wireIds: [],
      powerSymbolIds: [],
      errors: [`Template not found: ${templateId}`],
    };
  }
  
  const result: PlacementResult = {
    success: true,
    instanceId: instanceId || `${templateId}_${Date.now()}`,
    componentIds: [],
    wireIds: [],
    powerSymbolIds: [],
    errors: [],
  };
  
  const mapping = netMapping || {};
  
  // Helper to map net names
  const mapNet = (net: string): string => mapping[net] || net;
  
  try {
    // 1. Place components
    for (const comp of template.components) {
      const absX = x + comp.x;
      const absY = y + comp.y;
      
      const componentId = await schematic.placeComponentByLCSC(
        comp.lcsc,
        absX,
        absY,
        comp.rotation,
        comp.mirror
      );
      
      if (componentId) {
        result.componentIds.push(componentId);
        
        // Set designator
        const designator = getNextDesignator(comp.designatorPrefix);
        await schematic.setDesignator(componentId, designator);
        
        eda.sys_Log.info(`  Placed ${designator} (${comp.description}) at (${absX}, ${absY})`);
      } else {
        result.errors.push(`Failed to place component: ${comp.lcsc}`);
      }
    }
    
    // 2. Place power symbols
    for (const ps of template.powerSymbols) {
      const absX = x + ps.x;
      const absY = y + ps.y;
      const netName = mapNet(ps.net);
      
      const symbolId = await schematic.placePowerSymbol(
        ps.type,
        netName,
        absX,
        absY,
        ps.rotation
      );
      
      if (symbolId) {
        result.powerSymbolIds.push(symbolId);
      }
    }
    
    // 3. Draw internal wires
    for (const wire of template.wires) {
      // Offset wire points to absolute position
      const absPoints: number[] = [];
      for (let i = 0; i < wire.points.length; i += 2) {
        absPoints.push(x + wire.points[i]);
        absPoints.push(y + wire.points[i + 1]);
      }
      
      const netName = mapNet(wire.net);
      const wireId = await schematic.placeWire(absPoints, netName);
      
      if (wireId) {
        result.wireIds.push(wireId);
      }
    }
    
    result.success = result.errors.length === 0;
    
  } catch (error) {
    result.success = false;
    result.errors.push(`Exception during placement: ${error}`);
  }
  
  return result;
}

// ============================================================================
// GRID-BASED PLACEMENT
// ============================================================================

/**
 * Place templates in a grid layout
 * 
 * @param templateIds - Array of template IDs to place
 * @param grid - Grid settings
 * @returns Array of placement results
 */
export async function placeTemplatesInGrid(
  templateIds: string[],
  grid: GridSettings = DEFAULT_GRID
): Promise<PlacementResult[]> {
  resetDesignators();
  
  const results: PlacementResult[] = [];
  let currentX = grid.originX;
  let currentY = grid.originY;
  let rowMaxHeight = 0;
  
  for (let i = 0; i < templateIds.length; i++) {
    const templateId = templateIds[i];
    const template = getTemplate(templateId);
    
    if (!template) {
      results.push({
        success: false,
        instanceId: templateId,
        componentIds: [],
        wireIds: [],
        powerSymbolIds: [],
        errors: [`Template not found: ${templateId}`],
      });
      continue;
    }
    
    eda.sys_Log.info(`Placing template: ${template.name} at (${currentX}, ${currentY})`);
    
    const result = await placeTemplate(
      templateId,
      currentX,
      currentY,
      `${templateId}_${i}`
    );
    
    results.push(result);
    
    // Update position for next template
    rowMaxHeight = Math.max(rowMaxHeight, template.height);
    currentX += template.width + grid.horizontalSpacing * grid.unit;
    
    // Check if we need to wrap to next row (arbitrary max width)
    if (currentX > 5000) {
      currentX = grid.originX;
      currentY += rowMaxHeight + grid.verticalSpacing * grid.unit;
      rowMaxHeight = 0;
    }
  }
  
  return results;
}

// ============================================================================
// HORIZONTAL FLOW LAYOUT
// ============================================================================

/**
 * Place templates in a horizontal flow (power → MCU → peripherals)
 * 
 * @param templateIds - Template IDs in order left-to-right
 * @param startX - Starting X position
 * @param startY - Starting Y position
 * @param spacing - Spacing between templates (schematic units)
 */
export async function placeTemplatesHorizontal(
  templateIds: string[],
  startX: number = 500,
  startY: number = 500,
  spacing: number = 300
): Promise<PlacementResult[]> {
  resetDesignators();
  
  const results: PlacementResult[] = [];
  let currentX = startX;
  
  for (let i = 0; i < templateIds.length; i++) {
    const templateId = templateIds[i];
    const template = getTemplate(templateId);
    
    if (!template) {
      results.push({
        success: false,
        instanceId: templateId,
        componentIds: [],
        wireIds: [],
        powerSymbolIds: [],
        errors: [`Template not found: ${templateId}`],
      });
      continue;
    }
    
    eda.sys_Log.info(`Placing: ${template.name}`);
    
    const result = await placeTemplate(
      templateId,
      currentX,
      startY,
      `${templateId}_${i}`
    );
    
    results.push(result);
    currentX += template.width + spacing;
  }
  
  return results;
}

// ============================================================================
// INTER-TEMPLATE CONNECTIONS
// ============================================================================

/**
 * Connect two template ports with a wire
 * 
 * @param fromX - Starting X position
 * @param fromY - Starting Y position
 * @param toX - Ending X position
 * @param toY - Ending Y position
 * @param netName - Net name for the wire
 * @returns Wire ID or undefined
 */
export async function connectPorts(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  netName: string
): Promise<string | undefined> {
  return schematic.connectPoints(fromX, fromY, toX, toY, netName);
}

/**
 * Auto-connect templates by matching port names
 * 
 * Templates are connected when they have ports with matching net names.
 * Power nets (VCC, GND, 3V3, 5V) are connected via shared power symbols.
 * 
 * @param placements - Placed templates with their positions
 * @param templates - Template definitions (for port info)
 * @returns Array of wire IDs created
 */
export async function autoConnectTemplates(
  placements: Array<{ templateId: string; x: number; y: number; instanceId: string }>,
): Promise<string[]> {
  const wireIds: string[] = [];
  
  // This is a simplified auto-connect that relies on net names
  // In practice, power nets connect through power symbols
  // Signal nets would need explicit connection specification
  
  eda.sys_Log.info('Auto-connect: Using shared net names through power symbols');
  eda.sys_Log.info('Signal connections should be specified explicitly');
  
  return wireIds;
}

// ============================================================================
// FULL SCHEMATIC ASSEMBLY
// ============================================================================

/**
 * Assemble a complete schematic from a specification
 * 
 * @param assembly - Assembly specification
 * @returns Assembly result
 */
export async function assembleSchematic(
  assembly: SchematicAssembly
): Promise<AssemblyResult> {
  eda.sys_Log.info(`Assembling schematic: ${assembly.name}`);
  resetDesignators();
  
  const result: AssemblyResult = {
    success: true,
    placedInstances: [],
    connectionWireIds: [],
    errors: [],
    warnings: [],
  };
  
  // 1. Place all template instances
  for (const instance of assembly.instances) {
    eda.sys_Log.info(`Placing instance: ${instance.instanceId}`);
    
    const placement = await placeTemplate(
      instance.templateId,
      instance.x,
      instance.y,
      instance.instanceId,
      instance.netMapping
    );
    
    result.placedInstances.push(placement);
    
    if (!placement.success) {
      result.errors.push(...placement.errors);
    }
  }
  
  // 2. Create inter-template connections
  for (const conn of assembly.connections) {
    eda.sys_Log.info(`Connecting: ${conn.fromInstance}.${conn.fromPort} → ${conn.toInstance}.${conn.toPort}`);
    
    // Find the template instances and their port positions
    const fromInstance = assembly.instances.find(i => i.instanceId === conn.fromInstance);
    const toInstance = assembly.instances.find(i => i.instanceId === conn.toInstance);
    
    if (!fromInstance || !toInstance) {
      result.errors.push(`Connection error: instance not found`);
      continue;
    }
    
    const fromTemplate = getTemplate(fromInstance.templateId);
    const toTemplate = getTemplate(toInstance.templateId);
    
    if (!fromTemplate || !toTemplate) {
      result.errors.push(`Connection error: template not found`);
      continue;
    }
    
    // Find port positions
    const fromPort = fromTemplate.ports.find(p => p.net === conn.fromPort);
    const toPort = toTemplate.ports.find(p => p.net === conn.toPort);
    
    if (!fromPort || !toPort) {
      result.warnings.push(`Port not found: ${conn.fromPort} or ${conn.toPort}`);
      continue;
    }
    
    // Calculate absolute positions
    const fromX = fromInstance.x + fromPort.x;
    const fromY = fromInstance.y + fromPort.y;
    const toX = toInstance.x + toPort.x;
    const toY = toInstance.y + toPort.y;
    
    const netName = conn.netName || conn.fromPort;
    
    const wireId = await connectPorts(fromX, fromY, toX, toY, netName);
    if (wireId) {
      result.connectionWireIds.push(wireId);
    }
  }
  
  result.success = result.errors.length === 0;
  
  eda.sys_Log.info(`Assembly complete: ${result.success ? 'SUCCESS' : 'FAILED'}`);
  eda.sys_Log.info(`  Instances: ${result.placedInstances.length}`);
  eda.sys_Log.info(`  Connections: ${result.connectionWireIds.length}`);
  eda.sys_Log.info(`  Errors: ${result.errors.length}`);
  eda.sys_Log.info(`  Warnings: ${result.warnings.length}`);
  
  return result;
}

// ============================================================================
// EXPORTS
// ============================================================================

export const placement = {
  resetDesignators,
  placeTemplate,
  placeTemplatesInGrid,
  placeTemplatesHorizontal,
  connectPorts,
  autoConnectTemplates,
  assembleSchematic,
};
