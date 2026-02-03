/**
 * Simple I/O Templates
 * 
 * Basic input/output circuits:
 * - LED indicator
 * - Button with debounce
 * - I2C connector with pull-ups
 */

import { SubcircuitTemplate } from './types';

// ============================================================================
// LED INDICATOR
// ============================================================================

export const ledIndicatorTemplate: SubcircuitTemplate = {
  id: 'led-indicator',
  name: 'LED Indicator',
  description: 'LED with current limiting resistor (active high)',
  category: 'io',
  version: '1.0.0',
  
  width: 300,
  height: 200,
  
  components: [
    {
      id: 'r1',
      lcsc: 'C25805',  // 1k 0402
      description: 'Current limiting resistor 1k',
      x: 100,
      y: 100,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': 'GPIO',
        '2': 'LED_A',
      },
    },
    {
      id: 'd1',
      lcsc: 'C72043',  // Green LED 0603
      description: 'LED Green 0603',
      x: 200,
      y: 100,
      rotation: 0,
      designatorPrefix: 'D',
      pins: {
        'A': 'LED_A',
        'K': 'GND',
      },
    },
  ],
  
  wires: [
    { points: [130, 100, 170, 100], net: 'LED_A' },
    { points: [230, 100, 280, 100], net: 'GND' },
    { points: [280, 100, 280, 180], net: 'GND' },
  ],
  
  powerSymbols: [
    { type: 'Ground', net: 'GND', x: 280, y: 200 },
  ],
  
  ports: [
    { net: 'GPIO', direction: 'IN', x: 0, y: 100, description: 'GPIO input (active high)' },
    { net: 'GND', direction: 'GND', x: 300, y: 180, description: 'Ground' },
  ],
  
  internalNets: ['LED_A'],
};

/**
 * LED with different colors
 */
export const ledRedTemplate: SubcircuitTemplate = {
  ...ledIndicatorTemplate,
  id: 'led-red',
  name: 'LED Red',
  components: [
    ledIndicatorTemplate.components[0],
    { ...ledIndicatorTemplate.components[1], lcsc: 'C2286', description: 'LED Red 0603' },
  ],
};

export const ledBlueTemplate: SubcircuitTemplate = {
  ...ledIndicatorTemplate,
  id: 'led-blue',
  name: 'LED Blue',
  components: [
    ledIndicatorTemplate.components[0],
    { ...ledIndicatorTemplate.components[1], lcsc: 'C72041', description: 'LED Blue 0603' },
  ],
};

// ============================================================================
// BUTTON WITH DEBOUNCE
// ============================================================================

export const buttonDebounceTemplate: SubcircuitTemplate = {
  id: 'button-debounce',
  name: 'Button with Debounce',
  description: 'Tactile button with RC debounce (active low)',
  category: 'io',
  version: '1.0.0',
  
  width: 400,
  height: 250,
  
  components: [
    // Pull-up resistor
    {
      id: 'r_pu',
      lcsc: 'C25804',  // 10k 0402
      description: 'Pull-up resistor 10k',
      x: 100,
      y: 80,
      rotation: 90,
      designatorPrefix: 'R',
      pins: {
        '1': '3V3',
        '2': 'GPIO',
      },
    },
    // Tactile button
    {
      id: 'sw1',
      lcsc: 'C115357',  // 6x6mm tactile switch
      description: 'Tactile switch 6x6mm',
      x: 200,
      y: 125,
      rotation: 0,
      designatorPrefix: 'SW',
      pins: {
        '1': 'GPIO',
        '2': 'GND',
      },
    },
    // Debounce capacitor
    {
      id: 'c_deb',
      lcsc: 'C1525',  // 100nF 0402
      description: 'Debounce capacitor 100nF',
      x: 300,
      y: 125,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': 'GPIO',
        '2': 'GND',
      },
    },
  ],
  
  wires: [
    // 3V3 connection
    { points: [100, 50, 100, 80], net: '3V3' },
    
    // GPIO line
    { points: [100, 110, 100, 125], net: 'GPIO' },
    { points: [100, 125, 300, 125], net: 'GPIO' },
    
    // GND
    { points: [200, 155, 200, 200], net: 'GND' },
    { points: [200, 200, 300, 200], net: 'GND' },
    { points: [300, 155, 300, 200], net: 'GND' },
  ],
  
  powerSymbols: [
    { type: 'Power', net: '3V3', x: 100, y: 30 },
    { type: 'Ground', net: 'GND', x: 250, y: 230 },
  ],
  
  ports: [
    { net: '3V3', direction: 'POWER', x: 100, y: 0, description: '3.3V power' },
    { net: 'GND', direction: 'GND', x: 250, y: 250, description: 'Ground' },
    { net: 'GPIO', direction: 'OUT', x: 400, y: 125, description: 'GPIO output (active low when pressed)' },
  ],
  
  internalNets: [],
};

/**
 * Simple button without debounce
 */
export const buttonSimpleTemplate: SubcircuitTemplate = {
  ...buttonDebounceTemplate,
  id: 'button-simple',
  name: 'Button (Simple)',
  description: 'Tactile button with pull-up (no debounce)',
  
  components: [
    buttonDebounceTemplate.components[0],  // Pull-up
    buttonDebounceTemplate.components[1],  // Button
    // No debounce cap
  ],
};

// ============================================================================
// I2C CONNECTOR
// ============================================================================

export const i2cConnectorTemplate: SubcircuitTemplate = {
  id: 'i2c-connector',
  name: 'I2C Connector',
  description: '4-pin header with I2C pull-ups',
  category: 'interface',
  version: '1.0.0',
  
  width: 400,
  height: 300,
  
  components: [
    // 4-pin header
    {
      id: 'j1',
      lcsc: 'C492405',  // 2.54mm 4P header
      description: '4-pin header 2.54mm',
      x: 100,
      y: 150,
      rotation: 0,
      designatorPrefix: 'J',
      pins: {
        '1': '3V3',
        '2': 'GND',
        '3': 'SDA',
        '4': 'SCL',
      },
    },
    // SDA pull-up
    {
      id: 'r_sda',
      lcsc: 'C25905',  // 4.7k 0402
      description: 'SDA pull-up 4.7k',
      x: 250,
      y: 80,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': '3V3',
        '2': 'SDA',
      },
    },
    // SCL pull-up
    {
      id: 'r_scl',
      lcsc: 'C25905',  // 4.7k 0402
      description: 'SCL pull-up 4.7k',
      x: 350,
      y: 80,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': '3V3',
        '2': 'SCL',
      },
    },
  ],
  
  wires: [
    // 3V3 rail
    { points: [150, 50, 380, 50], net: '3V3' },
    { points: [150, 50, 150, 120], net: '3V3' },  // To header pin 1
    { points: [250, 50, 250, 60], net: '3V3' },   // To R_SDA
    { points: [350, 50, 350, 60], net: '3V3' },   // To R_SCL
    
    // GND
    { points: [150, 180, 150, 250], net: 'GND' },
    
    // SDA line
    { points: [150, 200, 200, 200], net: 'SDA' },
    { points: [250, 100, 250, 200], net: 'SDA' },
    { points: [200, 200, 250, 200], net: 'SDA' },
    
    // SCL line
    { points: [150, 220, 220, 220], net: 'SCL' },
    { points: [350, 100, 350, 220], net: 'SCL' },
    { points: [220, 220, 350, 220], net: 'SCL' },
  ],
  
  powerSymbols: [
    { type: 'Power', net: '3V3', x: 100, y: 30 },
    { type: 'Ground', net: 'GND', x: 150, y: 280 },
  ],
  
  ports: [
    { net: '3V3', direction: 'POWER', x: 50, y: 50, description: '3.3V power' },
    { net: 'GND', direction: 'GND', x: 150, y: 300, description: 'Ground' },
    { net: 'SDA', direction: 'BI', x: 400, y: 200, description: 'I2C Data' },
    { net: 'SCL', direction: 'BI', x: 400, y: 220, description: 'I2C Clock' },
  ],
  
  internalNets: [],
};

// ============================================================================
// UART HEADER
// ============================================================================

export const uartHeaderTemplate: SubcircuitTemplate = {
  id: 'uart-header',
  name: 'UART Header',
  description: '4-pin UART debug header (3V3, GND, TX, RX)',
  category: 'interface',
  version: '1.0.0',
  
  width: 200,
  height: 250,
  
  components: [
    {
      id: 'j1',
      lcsc: 'C492405',  // 2.54mm 4P header
      description: '4-pin header 2.54mm',
      x: 100,
      y: 125,
      rotation: 0,
      designatorPrefix: 'J',
      pins: {
        '1': '3V3',
        '2': 'GND',
        '3': 'TX',
        '4': 'RX',
      },
    },
  ],
  
  wires: [],
  
  powerSymbols: [
    { type: 'Power', net: '3V3', x: 100, y: 50 },
    { type: 'Ground', net: 'GND', x: 100, y: 200 },
  ],
  
  ports: [
    { net: '3V3', direction: 'POWER', x: 0, y: 95, description: '3.3V reference' },
    { net: 'GND', direction: 'GND', x: 0, y: 125, description: 'Ground' },
    { net: 'TX', direction: 'OUT', x: 200, y: 155, description: 'UART TX (MCU output)' },
    { net: 'RX', direction: 'IN', x: 200, y: 185, description: 'UART RX (MCU input)' },
  ],
  
  internalNets: [],
};
