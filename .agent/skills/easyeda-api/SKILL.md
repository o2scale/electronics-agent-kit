# EasyEDA Pro Extension API

> Complete reference for the EasyEDA Pro Extension API

## Overview

EasyEDA Pro provides a comprehensive JavaScript/TypeScript API for creating extensions that can programmatically control the schematic and PCB editors. The API is accessed through the global `eda` object.

**Documentation:** https://prodocs.easyeda.com/en/api/guide/
**Type Definitions:** `@jlceda/pro-api-types`

---

## Global Object: `eda`

All API calls go through the global `eda` object:

```typescript
// The eda object is globally available in extensions
eda.sch_PrimitiveComponent.create(...)
eda.pcb_PrimitiveLine.create(...)
eda.lib_Device.search(...)
```

---

## Coordinate Systems

### Schematic Coordinates
- **Units:** 0.01 inch (100 units = 1 inch = 2.54mm)
- **Origin:** Top-left of canvas
- **Y-axis:** Positive downward
- **Grid:** Typically 100 units (0.1 inch)

### PCB Coordinates
- **Units:** mil (0.001 inch = 0.0254mm)
- **Origin:** Board origin point (user-defined)
- **Y-axis:** Positive downward

### Conversion
```typescript
// Schematic: 100 units = 1 inch
const schInchToUnits = (inches: number) => inches * 100;

// PCB: 1000 mils = 1 inch
const pcbInchToMils = (inches: number) => inches * 1000;
const pcbMmToMils = (mm: number) => mm / 0.0254;
```

---

## Document Tree Management

### DMT_Project - Project Operations

```typescript
// Open a project
await eda.dmt_Project.openProject(projectUuid: string): Promise<boolean>

// Create a new project
await eda.dmt_Project.createProject(
  projectFriendlyName: string,
  projectName?: string,         // auto-generated if not provided
  teamUuid?: string,            // personal if not provided
  folderUuid?: string,
  description?: string
): Promise<string | undefined>  // returns project UUID

// Get current project info
await eda.dmt_Project.getCurrentProjectInfo(): Promise<IDMT_ProjectItem | undefined>

// Get all projects
await eda.dmt_Project.getAllProjectsUuid(
  teamUuid?: string,
  folderUuid?: string
): Promise<string[]>
```

### DMT_Schematic - Schematic Management

```typescript
// Create a schematic
await eda.dmt_Schematic.createSchematic(
  boardName?: string            // associate with board, or floating
): Promise<string | undefined>  // returns schematic UUID

// Create a schematic page
await eda.dmt_Schematic.createSchematicPage(
  schematicUuid: string
): Promise<string | undefined>  // returns page UUID

// Get schematic info
await eda.dmt_Schematic.getSchematicInfo(
  schematicUuid: string
): Promise<IDMT_SchematicItem | undefined>

// Get current schematic
await eda.dmt_Schematic.getCurrentSchematicInfo(): Promise<IDMT_SchematicItem | undefined>

// Get all schematics
await eda.dmt_Schematic.getAllSchematicsInfo(): Promise<IDMT_SchematicItem[]>
```

### DMT_Pcb - PCB Management

```typescript
// Create a PCB
await eda.dmt_Pcb.createPcb(
  boardName?: string
): Promise<string | undefined>

// Get PCB info
await eda.dmt_Pcb.getPcbInfo(pcbUuid: string): Promise<IDMT_PcbItem | undefined>

// Get current PCB
await eda.dmt_Pcb.getCurrentPcbInfo(): Promise<IDMT_PcbItem | undefined>
```

### DMT_EditorControl - Editor Control

```typescript
// Open a document in the editor
await eda.dmt_EditorControl.openDocument(
  documentUuid: string,
  splitScreenId?: string
): Promise<string | undefined>  // returns tab ID

// Close a document
await eda.dmt_EditorControl.closeDocument(tabId: string): Promise<boolean>

// Activate a document (bring to front)
await eda.dmt_EditorControl.activateDocument(tabId: string): Promise<boolean>

// Zoom to region
await eda.dmt_EditorControl.zoomToRegion(
  left: number, right: number, top: number, bottom: number,
  tabId?: string
): Promise<boolean>

// Zoom to all primitives
await eda.dmt_EditorControl.zoomToAllPrimitives(tabId?: string): Promise<{...} | false>
```

---

## Schematic Operations

### SCH_PrimitiveComponent - Component Placement

This is the **most important class** for schematic generation.

```typescript
// Create a component from library
await eda.sch_PrimitiveComponent.create(
  component: { libraryUuid: string; uuid: string } | ILIB_DeviceItem,
  x: number,                    // X coordinate
  y: number,                    // Y coordinate
  subPartName?: string,         // for multi-part symbols
  rotation?: number,            // 0, 90, 180, 270
  mirror?: boolean,             // horizontal flip
  addIntoBom?: boolean,         // include in BOM (default true)
  addIntoPcb?: boolean          // include in PCB (default true)
): Promise<ISCH_PrimitiveComponent | undefined>

// Create a power/ground symbol
await eda.sch_PrimitiveComponent.createNetFlag(
  identification: 'Power' | 'Ground' | 'AnalogGround' | 'ProtectGround',
  net: string,                  // net name (e.g., 'VCC', 'GND')
  x: number,
  y: number,
  rotation?: number,
  mirror?: boolean
): Promise<ISCH_PrimitiveComponent | undefined>

// Create a net port (for hierarchical designs)
await eda.sch_PrimitiveComponent.createNetPort(
  direction: 'IN' | 'OUT' | 'BI',
  net: string,
  x: number,
  y: number,
  rotation?: number,
  mirror?: boolean
): Promise<ISCH_PrimitiveComponent | undefined>

// Get a component by ID
await eda.sch_PrimitiveComponent.get(
  primitiveId: string
): Promise<ISCH_PrimitiveComponent | undefined>

// Get all components
await eda.sch_PrimitiveComponent.getAll(
  componentType?: ESCH_PrimitiveComponentType,
  allSchematicPages?: boolean
): Promise<ISCH_PrimitiveComponent[]>

// Modify a component
await eda.sch_PrimitiveComponent.modify(
  primitiveId: string | ISCH_PrimitiveComponent,
  property: {
    x?: number;
    y?: number;
    rotation?: number;
    mirror?: boolean;
    addIntoBom?: boolean;
    addIntoPcb?: boolean;
    designator?: string;
    name?: string;
    manufacturer?: string;
    supplierId?: string;        // LCSC part number
    // ... other properties
  }
): Promise<ISCH_PrimitiveComponent | undefined>

// Delete components
await eda.sch_PrimitiveComponent.delete(
  primitiveIds: string | string[] | ISCH_PrimitiveComponent[]
): Promise<boolean>

// Get all pins of a component
await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(
  primitiveId: string
): Promise<ISCH_PrimitiveComponentPin[] | undefined>
```

### SCH_PrimitiveWire - Wire Routing

```typescript
// Create a wire (polyline)
await eda.sch_PrimitiveWire.create(
  line: number[] | number[][],  // [x1,y1,x2,y2,...] or [[x1,y1,x2,y2], [...]]
  net?: string,                 // net name (auto-detected if not specified)
  color?: string | null,        // wire color
  lineWidth?: number | null,    // 1-10
  lineType?: ESCH_PrimitiveLineType | null  // solid, dashed, etc.
): Promise<ISCH_PrimitiveWire | undefined>

// Example: Create an L-shaped wire
await eda.sch_PrimitiveWire.create(
  [1000, 500, 1000, 300, 1200, 300],  // start, corner, end
  'VCC'
);

// Get all wires
await eda.sch_PrimitiveWire.getAll(
  net?: string | string[]       // filter by net name
): Promise<ISCH_PrimitiveWire[]>

// Modify a wire
await eda.sch_PrimitiveWire.modify(
  primitiveId: string,
  property: {
    line?: number[];
    net?: string;
    color?: string;
    lineWidth?: number;
  }
): Promise<ISCH_PrimitiveWire | undefined>

// Delete wires
await eda.sch_PrimitiveWire.delete(
  primitiveIds: string | string[]
): Promise<boolean>
```

### SCH_PrimitiveText - Text Annotations

```typescript
// Create text
await eda.sch_PrimitiveText.create(
  text: string,
  x: number,
  y: number,
  fontSize?: number,
  rotation?: number,
  color?: string
): Promise<ISCH_PrimitiveText | undefined>
```

### SCH_Document - Document Operations

```typescript
// Save the current document
await eda.sch_Document.save(): Promise<boolean>

// Check if document has unsaved changes
await eda.sch_Document.hasUnsavedChanges(): Promise<boolean>
```

### SCH_Drc - Electrical Rules Check

```typescript
// Run ERC
await eda.sch_Drc.runDrc(): Promise<...>

// Get DRC results
await eda.sch_Drc.getDrcResults(): Promise<...>
```

---

## PCB Operations

### PCB_PrimitiveComponent - Footprint Placement

```typescript
// Get all components on PCB
await eda.pcb_PrimitiveComponent.getAll(): Promise<IPCB_PrimitiveComponent[]>

// Get component by ID
await eda.pcb_PrimitiveComponent.get(
  primitiveId: string
): Promise<IPCB_PrimitiveComponent | undefined>

// Modify component position/rotation
await eda.pcb_PrimitiveComponent.modify(
  primitiveId: string,
  property: {
    x?: number;          // mils
    y?: number;          // mils
    rotation?: number;   // degrees
    layer?: EPCB_LayerId;
    locked?: boolean;
  }
): Promise<IPCB_PrimitiveComponent | undefined>
```

### PCB_PrimitiveLine - Traces

```typescript
// Create a trace
await eda.pcb_PrimitiveLine.create(
  startX: number, startY: number,
  endX: number, endY: number,
  width: number,                 // trace width in mils
  layer: EPCB_LayerId,          // TOP, BOTTOM, INNER_1, etc.
  net?: string
): Promise<IPCB_PrimitiveLine | undefined>

// Get all traces
await eda.pcb_PrimitiveLine.getAll(
  net?: string,
  layer?: EPCB_LayerId
): Promise<IPCB_PrimitiveLine[]>
```

### PCB_PrimitiveVia - Vias

```typescript
// Create a via
await eda.pcb_PrimitiveVia.create(
  x: number, y: number,
  holeDiameter: number,
  diameter: number,
  net?: string,
  type?: EPCB_PrimitiveViaType  // VIA, BLIND, SUTURE
): Promise<IPCB_PrimitiveVia | undefined>

// Get all vias
await eda.pcb_PrimitiveVia.getAll(): Promise<IPCB_PrimitiveVia[]>
```

### PCB_PrimitivePour - Copper Pour

```typescript
// Create copper pour
await eda.pcb_PrimitivePour.create(
  polygon: number[],            // outline coordinates
  layer: EPCB_LayerId,
  net: string,
  fillMethod?: EPCB_PrimitivePourFillMethod
): Promise<IPCB_PrimitivePour | undefined>
```

### PCB_Layer - Layer Management

```typescript
// Get layer info
await eda.pcb_Layer.getLayerInfo(
  layerId: EPCB_LayerId
): Promise<IPCB_LayerItem | undefined>

// Get all layers
await eda.pcb_Layer.getAllLayers(): Promise<IPCB_LayerItem[]>

// Set active layer
await eda.pcb_Layer.setActiveLayer(layerId: EPCB_LayerId): Promise<boolean>
```

### PCB_Drc - Design Rules Check

```typescript
// Run DRC
await eda.pcb_Drc.runDrc(): Promise<...>
```

### PCB_ManufactureData - Manufacturing Export

```typescript
// Export Gerber files
await eda.pcb_ManufactureData.exportGerber(options?: {...}): Promise<...>

// Export drill files
await eda.pcb_ManufactureData.exportDrill(options?: {...}): Promise<...>
```

---

## Component Library

### LIB_Device - Device Search

```typescript
// Search for devices
await eda.lib_Device.search(
  keyword: string,
  libraryUuid?: string,         // specific library
  classification?: ILIB_ClassificationIndex,
  pageSize?: number,
  pageIndex?: number
): Promise<ILIB_DeviceSearchItem[]>

// Get device by UUID
await eda.lib_Device.getDeviceInfo(
  libraryUuid: string,
  deviceUuid: string
): Promise<ILIB_DeviceItem | undefined>

// Example: Search for ESP32
const results = await eda.lib_Device.search('ESP32-S3');
console.log(results[0].name);        // "ESP32-S3-WROOM-1-N16R8"
console.log(results[0].supplierId);  // LCSC part number
```

### LIB_Symbol - Symbol Library

```typescript
// Search symbols
await eda.lib_Symbol.search(
  keyword: string,
  symbolType?: ELIB_SymbolType
): Promise<ILIB_SymbolSearchItem[]>

// Get symbol info
await eda.lib_Symbol.getSymbolInfo(
  libraryUuid: string,
  symbolUuid: string
): Promise<ILIB_SymbolItem | undefined>
```

### LIB_Footprint - Footprint Library

```typescript
// Search footprints
await eda.lib_Footprint.search(
  keyword: string
): Promise<ILIB_FootprintSearchItem[]>

// Get footprint info
await eda.lib_Footprint.getFootprintInfo(
  libraryUuid: string,
  footprintUuid: string
): Promise<ILIB_FootprintItem | undefined>
```

---

## System Utilities

### SYS_Dialog - User Dialogs

```typescript
// Show information message
eda.sys_Dialog.showInformationMessage(message: string, title?: string): void

// Show error message
eda.sys_Dialog.showErrorMessage(message: string, title?: string): void

// Show confirmation dialog
await eda.sys_Dialog.showConfirmDialog(
  message: string,
  title?: string
): Promise<boolean>
```

### SYS_Log - Logging

```typescript
// Log to console panel
eda.sys_Log.info(message: string): void
eda.sys_Log.warn(message: string): void
eda.sys_Log.error(message: string): void
```

### SYS_FileSystem - File Operations

```typescript
// Read file
await eda.sys_FileSystem.readFile(path: string): Promise<string>

// Write file
await eda.sys_FileSystem.writeFile(path: string, content: string): Promise<boolean>
```

---

## Layer IDs (EPCB_LayerId)

```typescript
enum EPCB_LayerId {
  TOP = 1,                    // Top copper
  BOTTOM = 2,                 // Bottom copper
  TOP_SILKSCREEN = 3,
  BOTTOM_SILKSCREEN = 4,
  TOP_SOLDER_MASK = 5,
  BOTTOM_SOLDER_MASK = 6,
  TOP_PASTE_MASK = 7,
  BOTTOM_PASTE_MASK = 8,
  TOP_ASSEMBLY = 9,
  BOTTOM_ASSEMBLY = 10,
  BOARD_OUTLINE = 11,
  MULTI = 12,                 // Multi-layer (for vias/pads)
  INNER_1 = 15,
  INNER_2 = 16,
  // ... up to INNER_32 = 46
}
```

---

## Component Types (ESCH_PrimitiveComponentType)

```typescript
enum ESCH_PrimitiveComponentType {
  COMPONENT = 'part',         // Regular component
  NET_FLAG = 'netflag',       // Power/ground symbol
  NET_PORT = 'netport',       // Hierarchical port
  NET_LABEL = 'netlabel',     // Net label
  DRAWING = 'sheet',          // Sheet symbol
}
```

---

## Example: Create Simple Schematic

```typescript
// 1. Search for components
const esp32 = (await eda.lib_Device.search('ESP32-C3-MINI'))[0];
const cap = (await eda.lib_Device.search('100nF 0402'))[0];

// 2. Place components
const mcu = await eda.sch_PrimitiveComponent.create(
  { libraryUuid: esp32.libraryUuid, uuid: esp32.uuid },
  2000, 1500,  // center of schematic
  undefined, 0, false, true, true
);

const c1 = await eda.sch_PrimitiveComponent.create(
  { libraryUuid: cap.libraryUuid, uuid: cap.uuid },
  1500, 1300,
  undefined, 0, false, true, true
);

// 3. Add power symbols
await eda.sch_PrimitiveComponent.createNetFlag('Power', '3V3', 1500, 1100);
await eda.sch_PrimitiveComponent.createNetFlag('Ground', 'GND', 1500, 1600);

// 4. Connect with wires
await eda.sch_PrimitiveWire.create([1500, 1200, 1500, 1250], '3V3');  // 3V3 to cap
await eda.sch_PrimitiveWire.create([1500, 1350, 1500, 1550], 'GND');  // cap to GND

// 5. Save
await eda.sch_Document.save();
```

---

## Extension Entry Point

```typescript
// src/index.ts
import type { ILIB_DeviceItem } from '@jlceda/pro-api-types';

export function activate(): void {
  eda.sys_Log.info('Electronics Agent Kit extension activated');
}

export async function createESP32Project(): Promise<void> {
  // Your schematic generation code here
}
```

---

## References

- Full API Reference: https://prodocs.easyeda.com/en/api/reference/pro-api.html
- SDK Repository: https://github.com/easyeda/pro-api-sdk
- Type Definitions: `npm install @jlceda/pro-api-types`
