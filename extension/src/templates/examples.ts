/**
 * Template Assembly Examples
 * 
 * Ready-to-use schematic assemblies demonstrating the template system
 */

import { SchematicAssembly } from './types';
import { assembleSchematic, placeTemplatesHorizontal } from './placement';
import { logTemplates } from './registry';

// ============================================================================
// EXAMPLE 1: ESP32 Dev Board
// ============================================================================

/**
 * ESP32-S3 development board schematic assembly
 * 
 * Components:
 * - USB-C power input
 * - 3.3V LDO regulator
 * - ESP32-S3 module
 * - Status LED
 * - Boot button
 * - I2C connector
 */
export const esp32DevBoardAssembly: SchematicAssembly = {
  name: 'ESP32-S3 Dev Board',
  description: 'Complete ESP32-S3 development board with USB-C power',
  
  instances: [
    // Power section (left)
    {
      templateId: 'usbc-power-simple',
      instanceId: 'power-usbc',
      x: 500,
      y: 500,
      designatorOffset: 0,
      netMapping: {
        'VBUS': '5V',
      },
      placedComponentIds: [],
      placedWireIds: [],
    },
    {
      templateId: 'ldo-3v3',
      instanceId: 'power-ldo',
      x: 1200,
      y: 500,
      designatorOffset: 10,
      netMapping: {
        'VIN': '5V',
        '3V3': '3V3',
      },
      placedComponentIds: [],
      placedWireIds: [],
    },
    
    // MCU section (center)
    {
      templateId: 'esp32-s3-minimal',
      instanceId: 'mcu',
      x: 2000,
      y: 300,
      designatorOffset: 20,
      netMapping: {},
      placedComponentIds: [],
      placedWireIds: [],
    },
    
    // Peripherals (right)
    {
      templateId: 'led-indicator',
      instanceId: 'led-status',
      x: 3200,
      y: 400,
      designatorOffset: 30,
      netMapping: {
        'GPIO': 'GPIO2',
      },
      placedComponentIds: [],
      placedWireIds: [],
    },
    {
      templateId: 'button-debounce',
      instanceId: 'btn-boot',
      x: 3200,
      y: 700,
      designatorOffset: 35,
      netMapping: {
        'GPIO': 'GPIO0',
      },
      placedComponentIds: [],
      placedWireIds: [],
    },
    {
      templateId: 'i2c-connector',
      instanceId: 'i2c',
      x: 3200,
      y: 1000,
      designatorOffset: 40,
      netMapping: {
        'SDA': 'GPIO4',
        'SCL': 'GPIO5',
      },
      placedComponentIds: [],
      placedWireIds: [],
    },
  ],
  
  connections: [
    // Power: USB-C VBUS → LDO VIN
    {
      fromInstance: 'power-usbc',
      fromPort: 'VBUS',
      toInstance: 'power-ldo',
      toPort: 'VIN',
      netName: '5V',
    },
    // Power: LDO VOUT → MCU 3V3
    {
      fromInstance: 'power-ldo',
      fromPort: '3V3',
      toInstance: 'mcu',
      toPort: '3V3',
      netName: '3V3',
    },
    // LED to GPIO2
    {
      fromInstance: 'mcu',
      fromPort: 'GPIO2',
      toInstance: 'led-status',
      toPort: 'GPIO',
      netName: 'GPIO2',
    },
    // Boot button to GPIO0
    {
      fromInstance: 'mcu',
      fromPort: 'GPIO0',
      toInstance: 'btn-boot',
      toPort: 'GPIO',
      netName: 'GPIO0',
    },
    // I2C connections
    {
      fromInstance: 'mcu',
      fromPort: 'GPIO4',
      toInstance: 'i2c',
      toPort: 'SDA',
      netName: 'I2C_SDA',
    },
    {
      fromInstance: 'mcu',
      fromPort: 'GPIO5',
      toInstance: 'i2c',
      toPort: 'SCL',
      netName: 'I2C_SCL',
    },
  ],
  
  powerNets: {
    vcc: '5V',
    gnd: 'GND',
    '3v3': '3V3',
  },
};

/**
 * Create ESP32 dev board schematic
 */
export async function createESP32DevBoard(): Promise<void> {
  eda.sys_Log.info('Creating ESP32-S3 Dev Board schematic...');
  eda.sys_Log.info('');
  
  const result = await assembleSchematic(esp32DevBoardAssembly);
  
  if (result.success) {
    eda.sys_Dialog.showInformationMessage(
      'ESP32-S3 Dev Board created!\n\n' +
      `Components: ${result.placedInstances.reduce((n, p) => n + p.componentIds.length, 0)}\n` +
      `Connections: ${result.connectionWireIds.length}\n\n` +
      'Includes:\n' +
      '- USB-C power input\n' +
      '- 3.3V LDO regulator\n' +
      '- ESP32-S3 with support circuits\n' +
      '- Status LED on GPIO2\n' +
      '- Boot button on GPIO0\n' +
      '- I2C connector on GPIO4/5',
      'Template Assembly'
    );
  } else {
    eda.sys_Dialog.showErrorMessage(
      `Assembly failed!\n\nErrors:\n${result.errors.join('\n')}`,
      'Template Assembly'
    );
  }
}

// ============================================================================
// EXAMPLE 2: Minimal Blinky
// ============================================================================

/**
 * Minimal ESP32 + LED blinky circuit
 */
export async function createMinimalBlinky(): Promise<void> {
  eda.sys_Log.info('Creating minimal blinky circuit...');
  
  // Simple horizontal layout
  const results = await placeTemplatesHorizontal(
    ['ldo-3v3', 'esp32-s3-minimal', 'led-indicator'],
    500,  // startX
    500,  // startY
    400   // spacing
  );
  
  const success = results.every(r => r.success);
  const totalComponents = results.reduce((n, r) => n + r.componentIds.length, 0);
  
  if (success) {
    eda.sys_Dialog.showInformationMessage(
      `Minimal blinky created!\n\n` +
      `Components: ${totalComponents}\n\n` +
      'Templates placed:\n' +
      '- LDO 3.3V regulator\n' +
      '- ESP32-S3 minimal\n' +
      '- LED indicator\n\n' +
      'Note: Connect GPIO to LED manually or use full assembly.',
      'Template Assembly'
    );
  } else {
    const errors = results.flatMap(r => r.errors);
    eda.sys_Dialog.showErrorMessage(
      `Placement failed!\n\nErrors:\n${errors.join('\n')}`,
      'Template Assembly'
    );
  }
}

// ============================================================================
// QUICK START
// ============================================================================

/**
 * Show available templates and examples
 */
export function showTemplateHelp(): void {
  logTemplates();
  
  eda.sys_Log.info('\n--- Examples ---');
  eda.sys_Log.info('  createESP32DevBoard()  - Full ESP32-S3 dev board');
  eda.sys_Log.info('  createMinimalBlinky()  - Simple blinky circuit');
  
  eda.sys_Dialog.showInformationMessage(
    'Template System Ready!\n\n' +
    'Available commands:\n' +
    '- createESP32DevBoard()\n' +
    '- createMinimalBlinky()\n' +
    '- logTemplates()\n\n' +
    'See console for template list.',
    'Electronics Agent Kit'
  );
}
