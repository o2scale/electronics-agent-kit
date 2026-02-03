/**
 * LDO 3.3V Power Supply Template
 * 
 * Simple linear regulator circuit:
 * - AMS1117-3.3 or AP2112K-3.3 LDO
 * - Input capacitor (10µF)
 * - Output capacitor (10µF)
 * 
 * Ports: VIN, VOUT (3V3), GND
 */

import { SubcircuitTemplate } from './types';

export const ldo3v3Template: SubcircuitTemplate = {
  id: 'ldo-3v3',
  name: 'LDO 3.3V Regulator',
  description: 'AMS1117-3.3 LDO with input/output capacitors',
  category: 'power',
  version: '1.0.0',
  
  // Bounding box
  width: 600,
  height: 400,
  
  components: [
    {
      id: 'u1',
      lcsc: 'C126438',  // AMS1117-3.3
      description: 'LDO 3.3V 1A SOT-223',
      x: 300,
      y: 200,
      rotation: 0,
      designatorPrefix: 'U',
      pins: {
        'VIN': 'VIN',
        'VOUT': '3V3',
        'GND': 'GND',
        'TAB': 'GND',
      },
    },
    {
      id: 'c_in',
      lcsc: 'C15849',  // 10µF 0805
      description: 'Input capacitor 10µF',
      x: 100,
      y: 200,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': 'VIN',
        '2': 'GND',
      },
    },
    {
      id: 'c_out',
      lcsc: 'C15849',  // 10µF 0805
      description: 'Output capacitor 10µF',
      x: 500,
      y: 200,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': '3V3',
        '2': 'GND',
      },
    },
  ],
  
  wires: [
    // VIN rail
    { points: [100, 150, 300, 150], net: 'VIN' },
    { points: [100, 150, 100, 170], net: 'VIN' },  // To input cap
    { points: [300, 150, 300, 170], net: 'VIN' },  // To LDO VIN
    
    // VOUT (3V3) rail
    { points: [300, 230, 300, 250], net: '3V3' },  // From LDO VOUT
    { points: [300, 250, 500, 250], net: '3V3' },
    { points: [500, 250, 500, 230], net: '3V3' },  // To output cap
    
    // GND rail
    { points: [100, 230, 100, 300], net: 'GND' },
    { points: [100, 300, 500, 300], net: 'GND' },
    { points: [300, 230, 300, 300], net: 'GND' },  // LDO GND
    { points: [500, 230, 500, 300], net: 'GND' },  // Output cap GND
  ],
  
  powerSymbols: [
    { type: 'Ground', net: 'GND', x: 300, y: 350 },
  ],
  
  ports: [
    {
      net: 'VIN',
      direction: 'POWER',
      x: 0,
      y: 150,
      description: 'Input voltage (4.5V-12V typical)',
    },
    {
      net: '3V3',
      direction: 'POWER',
      x: 600,
      y: 250,
      description: 'Regulated 3.3V output',
    },
    {
      net: 'GND',
      direction: 'GND',
      x: 300,
      y: 400,
      description: 'Ground',
    },
  ],
  
  internalNets: [],
};

/**
 * Alternative: AP2112K LDO (lower dropout, 600mA)
 */
export const ldo3v3LowDropoutTemplate: SubcircuitTemplate = {
  ...ldo3v3Template,
  id: 'ldo-3v3-low-dropout',
  name: 'LDO 3.3V Low Dropout (AP2112K)',
  description: 'AP2112K-3.3 LDO with low dropout voltage',
  
  components: [
    {
      id: 'u1',
      lcsc: 'C181028',  // AP2112K-3.3
      description: 'LDO 3.3V 600mA SOT-23-5',
      x: 300,
      y: 200,
      rotation: 0,
      designatorPrefix: 'U',
      pins: {
        'VIN': 'VIN',
        'VOUT': '3V3',
        'GND': 'GND',
        'EN': 'VIN',  // Enable tied to VIN
      },
    },
    {
      id: 'c_in',
      lcsc: 'C52923',  // 1µF 0402
      description: 'Input capacitor 1µF',
      x: 100,
      y: 200,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': 'VIN',
        '2': 'GND',
      },
    },
    {
      id: 'c_out',
      lcsc: 'C52923',  // 1µF 0402
      description: 'Output capacitor 1µF',
      x: 500,
      y: 200,
      rotation: 0,
      designatorPrefix: 'C',
      pins: {
        '1': '3V3',
        '2': 'GND',
      },
    },
  ],
  
  // Same wires and ports as base template
};
