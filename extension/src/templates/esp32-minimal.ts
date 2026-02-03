/**
 * ESP32-S3 Minimal Template
 * 
 * ESP32-S3-WROOM-1 module with:
 * - Decoupling capacitors
 * - EN reset circuit
 * - Boot mode selection
 * 
 * Ports: 3V3, GND, GPIO0-21, USB_D+, USB_D-
 */

import { SubcircuitTemplate } from './types';

export const esp32s3MinimalTemplate: SubcircuitTemplate = {
  id: 'esp32-s3-minimal',
  name: 'ESP32-S3 Minimal',
  description: 'ESP32-S3-WROOM-1 module with essential support circuitry',
  category: 'mcu',
  version: '1.0.0',
  
  // Bounding box
  width: 1000,
  height: 800,
  
  components: [
    // Main MCU module
    {
      id: 'u1',
      lcsc: 'C2913202',  // ESP32-S3-WROOM-1-N16R8
      description: 'ESP32-S3 WiFi/BLE module',
      x: 500,
      y: 400,
      rotation: 0,
      designatorPrefix: 'U',
      pins: {
        '3V3': '3V3',
        'GND': 'GND',
        'EN': 'EN',
        'GPIO0': 'GPIO0',
        'GPIO1': 'GPIO1',
        'GPIO2': 'GPIO2',
        'GPIO3': 'GPIO3',
        'GPIO4': 'GPIO4',
        'GPIO5': 'GPIO5',
        'GPIO6': 'GPIO6',
        'GPIO7': 'GPIO7',
        'GPIO8': 'GPIO8',
        'GPIO9': 'GPIO9',
        'GPIO10': 'GPIO10',
        'GPIO11': 'GPIO11',
        'GPIO12': 'GPIO12',
        'GPIO13': 'GPIO13',
        'GPIO14': 'GPIO14',
        'GPIO15': 'GPIO15',
        'GPIO16': 'GPIO16',
        'GPIO17': 'GPIO17',
        'GPIO18': 'GPIO18',
        'GPIO19': 'USB_D-',
        'GPIO20': 'USB_D+',
        'GPIO21': 'GPIO21',
      },
    },
    
    // Decoupling capacitors
    {
      id: 'c1',
      lcsc: 'C15849',  // 10µF 0805
      description: 'Bulk decoupling 10µF',
      x: 200,
      y: 300,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': '3V3',
        '2': 'GND',
      },
    },
    {
      id: 'c2',
      lcsc: 'C1525',  // 100nF 0402
      description: 'Decoupling 100nF',
      x: 200,
      y: 400,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': '3V3',
        '2': 'GND',
      },
    },
    {
      id: 'c3',
      lcsc: 'C1525',  // 100nF 0402
      description: 'Decoupling 100nF',
      x: 200,
      y: 500,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': '3V3',
        '2': 'GND',
      },
    },
    
    // EN reset circuit (RC)
    {
      id: 'c_en',
      lcsc: 'C1525',  // 100nF
      description: 'EN filter capacitor',
      x: 300,
      y: 150,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': 'EN',
        '2': 'GND',
      },
    },
    {
      id: 'r_en',
      lcsc: 'C25804',  // 10k 0402
      description: 'EN pull-up 10k',
      x: 200,
      y: 150,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': '3V3',
        '2': 'EN',
      },
    },
    
    // GPIO0 boot mode (active low for download)
    {
      id: 'r_boot',
      lcsc: 'C25804',  // 10k 0402
      description: 'GPIO0 pull-up 10k (boot mode)',
      x: 800,
      y: 150,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': '3V3',
        '2': 'GPIO0',
      },
    },
  ],
  
  wires: [
    // 3V3 rail (left side)
    { points: [150, 250, 150, 550], net: '3V3' },
    { points: [150, 300, 200, 300], net: '3V3' },  // To C1
    { points: [150, 400, 200, 400], net: '3V3' },  // To C2
    { points: [150, 500, 200, 500], net: '3V3' },  // To C3
    { points: [150, 150, 200, 150], net: '3V3' },  // To R_EN
    { points: [150, 150, 150, 250], net: '3V3' },  // Connect rails
    
    // EN line
    { points: [200, 170, 200, 200], net: 'EN' },   // From R_EN
    { points: [200, 200, 300, 200], net: 'EN' },   // To C_EN and MCU
    { points: [300, 170, 300, 200], net: 'EN' },   // C_EN top
    
    // Boot resistor to GPIO0
    { points: [800, 170, 800, 250], net: 'GPIO0' },
    { points: [800, 150, 850, 150], net: '3V3' },  // R_boot to 3V3
    { points: [850, 150, 850, 250], net: '3V3' },  // Connect to rail
    
    // GND rail
    { points: [200, 330, 200, 530], net: 'GND' },
    { points: [200, 530, 300, 530], net: 'GND' },  // C_EN GND
    { points: [300, 170, 300, 200], net: 'GND' },  // Through cap
  ],
  
  powerSymbols: [
    { type: 'Power', net: '3V3', x: 100, y: 200 },
    { type: 'Ground', net: 'GND', x: 200, y: 600 },
  ],
  
  ports: [
    // Power
    { net: '3V3', direction: 'POWER', x: 0, y: 400, description: '3.3V power input' },
    { net: 'GND', direction: 'GND', x: 0, y: 600, description: 'Ground' },
    
    // USB
    { net: 'USB_D+', direction: 'BI', x: 1000, y: 300, description: 'USB D+ (GPIO20)' },
    { net: 'USB_D-', direction: 'BI', x: 1000, y: 350, description: 'USB D- (GPIO19)' },
    
    // Control
    { net: 'EN', direction: 'IN', x: 0, y: 150, description: 'Enable (reset) - active high' },
    { net: 'GPIO0', direction: 'BI', x: 1000, y: 150, description: 'Boot mode select' },
    
    // General GPIO
    { net: 'GPIO1', direction: 'BI', x: 1000, y: 400, description: 'GPIO1' },
    { net: 'GPIO2', direction: 'BI', x: 1000, y: 430, description: 'GPIO2' },
    { net: 'GPIO3', direction: 'BI', x: 1000, y: 460, description: 'GPIO3' },
    { net: 'GPIO4', direction: 'BI', x: 1000, y: 490, description: 'GPIO4 (I2C SDA typical)' },
    { net: 'GPIO5', direction: 'BI', x: 1000, y: 520, description: 'GPIO5 (I2C SCL typical)' },
    { net: 'GPIO6', direction: 'BI', x: 1000, y: 550, description: 'GPIO6' },
    { net: 'GPIO7', direction: 'BI', x: 1000, y: 580, description: 'GPIO7' },
    { net: 'GPIO8', direction: 'BI', x: 1000, y: 610, description: 'GPIO8' },
  ],
  
  internalNets: [],
};

/**
 * ESP32-C3 variant (smaller, RISC-V)
 */
export const esp32c3MinimalTemplate: SubcircuitTemplate = {
  ...esp32s3MinimalTemplate,
  id: 'esp32-c3-minimal',
  name: 'ESP32-C3 Minimal',
  description: 'ESP32-C3-MINI-1 module with essential support circuitry',
  
  components: [
    {
      id: 'u1',
      lcsc: 'C3013922',  // ESP32-C3-MINI-1
      description: 'ESP32-C3 WiFi/BLE module (RISC-V)',
      x: 500,
      y: 400,
      rotation: 0,
      designatorPrefix: 'U',
      pins: {
        '3V3': '3V3',
        'GND': 'GND',
        'EN': 'EN',
        'GPIO0': 'GPIO0',
        'GPIO1': 'GPIO1',
        'GPIO2': 'GPIO2',
        'GPIO3': 'GPIO3',
        'GPIO4': 'GPIO4',
        'GPIO5': 'GPIO5',
        'GPIO6': 'GPIO6',
        'GPIO7': 'GPIO7',
        'GPIO8': 'GPIO8',
        'GPIO9': 'GPIO9',
        'GPIO10': 'GPIO10',
        'GPIO18': 'USB_D-',
        'GPIO19': 'USB_D+',
        'GPIO20': 'UART_RX',
        'GPIO21': 'UART_TX',
      },
    },
    // Same decoupling and support as ESP32-S3
    ...esp32s3MinimalTemplate.components.slice(1),
  ],
};
