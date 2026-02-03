/**
 * Templates Module Index
 * 
 * Exports all template-related functionality
 */

// Types
export * from './types';

// Registry
export {
  templateRegistry,
  getTemplate,
  getAllTemplates,
  getTemplatesByCategory,
  listTemplateIds,
  logTemplates,
  getTemplatePorts,
  getTemplateSummary,
} from './registry';

// Individual templates
export { ldo3v3Template, ldo3v3LowDropoutTemplate } from './ldo-3v3';
export { esp32s3MinimalTemplate, esp32c3MinimalTemplate } from './esp32-minimal';
export { usbcPowerTemplate, usbcPowerSimpleTemplate } from './usbc-power';
export {
  ledIndicatorTemplate,
  ledRedTemplate,
  ledBlueTemplate,
  buttonDebounceTemplate,
  buttonSimpleTemplate,
  i2cConnectorTemplate,
  uartHeaderTemplate,
} from './io-basic';

// Placement engine
export {
  placement,
  resetDesignators,
  placeTemplate,
  placeTemplatesInGrid,
  placeTemplatesHorizontal,
  connectPorts,
  autoConnectTemplates,
  assembleSchematic,
} from './placement';

// Examples
export { createESP32DevBoard, createMinimalBlinky } from './examples';
