/**
 * Template Registry
 * 
 * Central registry of all available subcircuit templates
 */

import { SubcircuitTemplate } from './types';

// Import all templates
import { ldo3v3Template, ldo3v3LowDropoutTemplate } from './ldo-3v3';
import { esp32s3MinimalTemplate, esp32c3MinimalTemplate } from './esp32-minimal';
import { usbcPowerTemplate, usbcPowerSimpleTemplate } from './usbc-power';
import {
  ledIndicatorTemplate,
  ledRedTemplate,
  ledBlueTemplate,
  buttonDebounceTemplate,
  buttonSimpleTemplate,
  i2cConnectorTemplate,
  uartHeaderTemplate,
} from './io-basic';

// ============================================================================
// TEMPLATE REGISTRY
// ============================================================================

/**
 * All available templates indexed by ID
 */
export const templateRegistry: Record<string, SubcircuitTemplate> = {
  // Power
  'ldo-3v3': ldo3v3Template,
  'ldo-3v3-low-dropout': ldo3v3LowDropoutTemplate,
  'usbc-power': usbcPowerTemplate,
  'usbc-power-simple': usbcPowerSimpleTemplate,
  
  // MCU
  'esp32-s3-minimal': esp32s3MinimalTemplate,
  'esp32-c3-minimal': esp32c3MinimalTemplate,
  
  // I/O
  'led-indicator': ledIndicatorTemplate,
  'led-red': ledRedTemplate,
  'led-blue': ledBlueTemplate,
  'button-debounce': buttonDebounceTemplate,
  'button-simple': buttonSimpleTemplate,
  
  // Interface
  'i2c-connector': i2cConnectorTemplate,
  'uart-header': uartHeaderTemplate,
};

/**
 * Get a template by ID
 */
export function getTemplate(templateId: string): SubcircuitTemplate | undefined {
  return templateRegistry[templateId];
}

/**
 * Get all templates
 */
export function getAllTemplates(): SubcircuitTemplate[] {
  return Object.values(templateRegistry);
}

/**
 * Get templates by category
 */
export function getTemplatesByCategory(category: SubcircuitTemplate['category']): SubcircuitTemplate[] {
  return getAllTemplates().filter(t => t.category === category);
}

/**
 * List available template IDs
 */
export function listTemplateIds(): string[] {
  return Object.keys(templateRegistry);
}

/**
 * Log all available templates
 */
export function logTemplates(): void {
  eda.sys_Log.info('Available templates:');
  
  const categories = ['power', 'mcu', 'interface', 'io'] as const;
  
  for (const category of categories) {
    const templates = getTemplatesByCategory(category);
    if (templates.length > 0) {
      eda.sys_Log.info(`\n  ${category.toUpperCase()}:`);
      for (const t of templates) {
        eda.sys_Log.info(`    ${t.id}: ${t.name}`);
      }
    }
  }
}

// ============================================================================
// TEMPLATE SUMMARY
// ============================================================================

/**
 * Get a summary of a template's ports
 */
export function getTemplatePorts(templateId: string): { power: string[], signals: string[] } {
  const template = getTemplate(templateId);
  if (!template) {
    return { power: [], signals: [] };
  }
  
  const power: string[] = [];
  const signals: string[] = [];
  
  for (const port of template.ports) {
    if (port.direction === 'POWER' || port.direction === 'GND') {
      power.push(port.net);
    } else {
      signals.push(port.net);
    }
  }
  
  return { power, signals };
}

/**
 * Get a human-readable summary of a template
 */
export function getTemplateSummary(templateId: string): string {
  const template = getTemplate(templateId);
  if (!template) {
    return `Template not found: ${templateId}`;
  }
  
  const ports = getTemplatePorts(templateId);
  
  return `
Template: ${template.name} (${template.id})
Category: ${template.category}
Description: ${template.description}
Size: ${template.width} x ${template.height} units
Components: ${template.components.length}
Power ports: ${ports.power.join(', ') || 'none'}
Signal ports: ${ports.signals.join(', ') || 'none'}
  `.trim();
}
