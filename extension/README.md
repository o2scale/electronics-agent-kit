# Electronics Agent Kit - EasyEDA Pro Extension

EasyEDA Pro extension for AI-powered electronics design.

## Overview

This extension provides a programmatic API for creating and manipulating schematics and PCBs in EasyEDA Pro. It's designed to work with AI agents that can generate electronics designs.

## Installation

### Prerequisites

- [EasyEDA Pro](https://easyeda.com/page/pro) installed (v2.2.0 or later)
- [Node.js](https://nodejs.org/) 18+ (for building)

### Build the Extension

```bash
cd extension

# Install dependencies
npm install

# Build TypeScript
npm run build
```

### Load in EasyEDA Pro

1. Open EasyEDA Pro
2. Go to **Settings → Extensions → Load Extension**
3. Select the `extension` folder
4. The extension will load and show "Electronics Agent Kit activated"

## Usage

### Console Commands

Open the EasyEDA Pro console (View → Console) and use these functions:

```javascript
// Search for components
await searchComponents('ESP32-S3');

// Place a component by LCSC part number
await placeComponentByLCSC('C2913202', 2000, 1500);  // ESP32-S3

// Place power symbols
await placePowerSymbol('Power', '3V3', 1500, 1000);
await placePowerSymbol('Ground', 'GND', 1500, 2000);

// Draw wires
await placeWire([1500, 1100, 1500, 1200], '3V3');

// Run verification
await runERC();
await runDRC();

// Show status
showStatus();
```

### Example: Create a Simple Circuit

```javascript
// Run the built-in example
await createExampleCircuit();
```

This creates:
- ESP32-S3-WROOM-1 module
- 100nF decoupling capacitor
- 3V3 and GND power symbols
- Power connections

## API Reference

### Schematic Module (`schematic`)

#### Component Placement

```typescript
// Place component by LCSC part number
schematic.placeComponentByLCSC(lcscPart: string, x: number, y: number, rotation?: number): Promise<string | undefined>

// Place power/ground symbol
schematic.placePowerSymbol(type: 'Power' | 'Ground', netName: string, x: number, y: number): Promise<string | undefined>

// Place net port (hierarchical)
schematic.placeNetPort(direction: 'IN' | 'OUT' | 'BI', netName: string, x: number, y: number): Promise<string | undefined>
```

#### Wire Operations

```typescript
// Place wire
schematic.placeWire(points: number[], netName?: string): Promise<string | undefined>

// Connect two points with L-shaped wire
schematic.connectPoints(x1: number, y1: number, x2: number, y2: number, netName?: string): Promise<string | undefined>
```

#### Queries

```typescript
// Get all components
schematic.getAllComponents(allPages?: boolean): Promise<any[]>

// Get all wires
schematic.getAllWires(netName?: string): Promise<any[]>

// Get component pins
schematic.getComponentPins(componentId: string): Promise<any[]>
```

#### Verification

```typescript
// Run ERC
schematic.runERC(): Promise<{errors: any[], errorCount: number, warnCount: number}>
```

### PCB Module (`pcb`)

#### Component Operations

```typescript
// Get all components
pcb.getAllComponents(): Promise<any[]>

// Move component
pcb.moveComponent(componentId: string, x: number, y: number, rotation?: number): Promise<boolean>

// Flip to other side
pcb.flipComponent(componentId: string, toBottom: boolean): Promise<boolean>
```

#### Trace Operations

```typescript
// Create trace
pcb.createTrace(startX: number, startY: number, endX: number, endY: number, width: number, layer: number, net?: string): Promise<string | undefined>

// Create via
pcb.createVia(x: number, y: number, holeDiameter?: number, viaDiameter?: number, net?: string): Promise<string | undefined>
```

#### Pour Operations

```typescript
// Create copper pour
pcb.createPour(polygon: number[], layer: number, net: string): Promise<string | undefined>

// Create rectangular pour
pcb.createRectangularPour(x: number, y: number, width: number, height: number, layer: number, net?: string): Promise<string | undefined>
```

#### Manufacturing

```typescript
// Export Gerbers
pcb.exportGerber(options?: any): Promise<any>

// Export drill files
pcb.exportDrill(options?: any): Promise<any>

// Run DRC
pcb.runDRC(): Promise<any>
```

### Library Module (`library`)

```typescript
// Search for components
library.search(keyword: string, limit?: number): Promise<any[]>

// Search and log results
library.searchAndLog(keyword: string, limit?: number): Promise<any[]>

// Find by LCSC part number
library.findByLCSC(lcscPart: string): Promise<any>

// Common parts dictionary
library.CommonParts.R_10K_0402  // 'C25804'
library.CommonParts.C_100NF_0402  // 'C1525'
library.CommonParts.MCU_ESP32_S3_WROOM  // 'C2913202'
```

## Coordinate Systems

### Schematic

- **Units:** 100 units = 1 inch = 2.54mm
- **Grid:** Standard 100-unit grid
- **Typical placement area:** 500-4000 units

### PCB

- **Units:** mils (0.001 inch = 0.0254mm)
- **Conversion:** `pcb.mmToMils(mm)`, `pcb.milsToMm(mils)`

### Layer IDs

```typescript
pcb.Layers.TOP          // 1
pcb.Layers.BOTTOM       // 2
pcb.Layers.BOARD_OUTLINE // 11
pcb.Layers.INNER_1      // 15
pcb.Layers.INNER_2      // 16
```

## Common LCSC Part Numbers

| Component | LCSC | Description |
|-----------|------|-------------|
| C25804 | 10k 0402 | Resistor |
| C1525 | 100nF 0402 | Capacitor |
| C15849 | 10µF 0805 | Capacitor |
| C126438 | AMS1117-3.3 | LDO 3.3V |
| C181028 | AP2112K-3.3 | LDO 3.3V |
| C2913202 | ESP32-S3-WROOM | WiFi/BLE MCU |
| C3013922 | ESP32-C3-MINI | WiFi/BLE MCU |

## Development

### File Structure

```
extension/
├── package.json          # NPM config
├── extension.json        # EasyEDA manifest
├── tsconfig.json         # TypeScript config
├── src/
│   ├── index.ts          # Entry point
│   ├── schematic.ts      # Schematic operations
│   ├── pcb.ts            # PCB operations
│   └── library.ts        # Component library
└── dist/                 # Compiled output (after build)
```

### Build Commands

```bash
npm run build   # Compile TypeScript
npm run watch   # Watch mode for development
npm run clean   # Remove dist folder
```

### Testing

1. Build the extension: `npm run build`
2. Load in EasyEDA Pro
3. Open Console (View → Console)
4. Test functions:
   ```javascript
   await searchComponents('resistor 10k');
   showStatus();
   ```

## Troubleshooting

### Extension not loading

- Verify EasyEDA Pro version ≥ 2.2.0
- Check Console for error messages
- Ensure `dist/index.js` exists after build

### Component not found

- Verify LCSC part number is correct
- Try searching with broader terms
- Check internet connection (LCSC is cloud-based)

### API errors

- Check Console for detailed error messages
- Verify you're in the correct editor (schematic vs PCB)
- Some operations require an open document

## License

MIT License - see [LICENSE](../LICENSE) for details.

## Related

- [EasyEDA Pro API Docs](https://prodocs.easyeda.com/en/api/guide/)
- [LCSC Components](https://lcsc.com/)
- [JLCPCB Assembly](https://jlcpcb.com/)
