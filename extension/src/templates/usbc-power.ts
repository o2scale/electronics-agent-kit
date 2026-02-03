/**
 * USB-C Power Input Template
 * 
 * USB-C connector for power input:
 * - USB-C 16-pin connector
 * - CC resistors for UFP (sink) mode
 * - VBUS input with protection
 * 
 * Ports: VBUS (5V), GND, CC1, CC2
 */

import { SubcircuitTemplate } from './types';

export const usbcPowerTemplate: SubcircuitTemplate = {
  id: 'usbc-power',
  name: 'USB-C Power Input',
  description: 'USB-C connector configured as power sink (UFP)',
  category: 'power',
  version: '1.0.0',
  
  // Bounding box
  width: 600,
  height: 500,
  
  components: [
    // USB-C connector
    {
      id: 'j1',
      lcsc: 'C2765186',  // USB-C 16P SMD
      description: 'USB-C receptacle 16-pin',
      x: 100,
      y: 250,
      rotation: 0,
      designatorPrefix: 'J',
      pins: {
        'VBUS1': 'VBUS',
        'VBUS2': 'VBUS',
        'GND1': 'GND',
        'GND2': 'GND',
        'CC1': 'CC1',
        'CC2': 'CC2',
        'D+1': 'USB_D+',
        'D-1': 'USB_D-',
        'D+2': 'USB_D+',
        'D-2': 'USB_D-',
        'SBU1': 'NC',
        'SBU2': 'NC',
        'SHIELD': 'GND',
      },
    },
    
    // CC1 pull-down resistor (5.1k for UFP/sink)
    {
      id: 'r_cc1',
      lcsc: 'C25917',  // 5.1k 0402 1%
      description: 'CC1 pull-down 5.1k (UFP)',
      x: 350,
      y: 150,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': 'CC1',
        '2': 'GND',
      },
    },
    
    // CC2 pull-down resistor
    {
      id: 'r_cc2',
      lcsc: 'C25917',  // 5.1k 0402 1%
      description: 'CC2 pull-down 5.1k (UFP)',
      x: 350,
      y: 350,
      rotation: 0,
      designatorPrefix: 'R',
      pins: {
        '1': 'CC2',
        '2': 'GND',
      },
    },
    
    // VBUS bulk capacitor
    {
      id: 'c_vbus',
      lcsc: 'C15849',  // 10µF 0805
      description: 'VBUS bulk capacitor 10µF',
      x: 450,
      y: 250,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': 'VBUS',
        '2': 'GND',
      },
    },
    
    // Optional: ESD protection
    {
      id: 'd_esd',
      lcsc: 'C2827654',  // USBLC6-2SC6 or similar
      description: 'USB ESD protection',
      x: 500,
      y: 150,
      rotation: 0,
      designatorPrefix: 'D',
      pins: {
        'VBUS': 'VBUS',
        'GND': 'GND',
        'IO1': 'USB_D+',
        'IO2': 'USB_D-',
      },
    },
  ],
  
  wires: [
    // VBUS rail
    { points: [150, 100, 550, 100], net: 'VBUS' },
    { points: [150, 100, 150, 200], net: 'VBUS' },  // From connector
    { points: [450, 100, 450, 220], net: 'VBUS' },  // To bulk cap
    { points: [500, 100, 500, 120], net: 'VBUS' },  // To ESD
    
    // GND rail
    { points: [150, 450, 550, 450], net: 'GND' },
    { points: [150, 300, 150, 450], net: 'GND' },  // From connector
    { points: [350, 180, 350, 450], net: 'GND' },  // CC1 resistor GND
    { points: [350, 380, 350, 450], net: 'GND' },  // CC2 resistor GND
    { points: [450, 280, 450, 450], net: 'GND' },  // Bulk cap GND
    
    // CC lines
    { points: [200, 150, 350, 150], net: 'CC1' },
    { points: [200, 350, 350, 350], net: 'CC2' },
    
    // USB data lines
    { points: [200, 200, 500, 200], net: 'USB_D+' },
    { points: [200, 250, 500, 250], net: 'USB_D-' },
  ],
  
  powerSymbols: [
    { type: 'Ground', net: 'GND', x: 300, y: 480 },
  ],
  
  ports: [
    // Power output
    { net: 'VBUS', direction: 'POWER', x: 600, y: 100, description: 'USB VBUS (5V nominal)' },
    { net: 'GND', direction: 'GND', x: 600, y: 450, description: 'Ground' },
    
    // USB data (if needed)
    { net: 'USB_D+', direction: 'BI', x: 600, y: 200, description: 'USB D+' },
    { net: 'USB_D-', direction: 'BI', x: 600, y: 250, description: 'USB D-' },
    
    // CC lines (for advanced use)
    { net: 'CC1', direction: 'BI', x: 600, y: 150, description: 'CC1 (for PD negotiation)' },
    { net: 'CC2', direction: 'BI', x: 600, y: 350, description: 'CC2 (for PD negotiation)' },
  ],
  
  internalNets: ['NC'],
};

/**
 * Simple USB-C power (no data lines)
 */
export const usbcPowerSimpleTemplate: SubcircuitTemplate = {
  ...usbcPowerTemplate,
  id: 'usbc-power-simple',
  name: 'USB-C Power (Simple)',
  description: 'USB-C power input without data lines or ESD protection',
  
  components: [
    usbcPowerTemplate.components[0],  // Connector
    usbcPowerTemplate.components[1],  // CC1 resistor
    usbcPowerTemplate.components[2],  // CC2 resistor
    usbcPowerTemplate.components[3],  // VBUS cap
    // No ESD protection
  ],
  
  ports: [
    { net: 'VBUS', direction: 'POWER', x: 600, y: 100, description: 'USB VBUS (5V)' },
    { net: 'GND', direction: 'GND', x: 600, y: 450, description: 'Ground' },
  ],
};
