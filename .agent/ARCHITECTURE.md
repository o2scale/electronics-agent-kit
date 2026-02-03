# Electronics Agent Kit Architecture

> AI-powered agents for electronics engineering: schematics, PCB layout, firmware, and manufacturing.

## Overview

The Electronics Agent Kit brings Antigravity-style agentic development to electronics engineering. It provides specialized agents, skills, and workflows for **EasyEDA Pro**-based hardware design and PlatformIO-based firmware development.

**Why EasyEDA Pro?**
- Full programmatic API for schematic AND PCB operations
- Native JLCPCB/LCSC integration (same company)
- Cloud-based projects with collaboration
- Complete TypeScript type definitions
- Free to use

---

## Platform Comparison

| Capability | EasyEDA Pro | KiCad |
|------------|-------------|-------|
| Schematic Component Create | **Full API** | Not available |
| Schematic Wire Create | **Full API** | Not available |
| Schematic Modify | **Full CRUD** | Read only |
| PCB Operations | **Full CRUD** | 80% coverage |
| Component Library | **LCSC integrated** | Manual |
| Manufacturing | **JLCPCB native** | Export only |
| DRC/ERC | Yes | Yes |
| Cloud Projects | **Yes** | No |

---

## Current Capabilities

### What Works NOW

| Capability | Status | How |
|------------|--------|-----|
| Schematic component placement | **READY** | `eda.sch_PrimitiveComponent.create()` |
| Schematic wire routing | **READY** | `eda.sch_PrimitiveWire.create()` |
| Schematic net flags (power/ground) | **READY** | `eda.sch_PrimitiveComponent.createNetFlag()` |
| PCB component operations | **READY** | `eda.pcb_PrimitiveComponent.*` |
| PCB trace/via operations | **READY** | `eda.pcb_PrimitiveLine/Via.*` |
| Component library search | **READY** | `eda.lib_Device.search()` |
| LCSC part lookup | **READY** | Native integration |
| DRC/ERC validation | **READY** | `eda.sch_Drc.*`, `eda.pcb_Drc.*` |
| Gerber/BOM export | **READY** | `eda.pcb_ManufactureData.*` |
| Firmware development | **READY** | PlatformIO |

### The AI Challenge: Layout Intelligence

While we have full API access, the AI still needs to determine:

```
┌─────────────────────────────────────────────────────────────────┐
│              WHAT THE AI MUST FIGURE OUT                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Component placement strategy                                 │
│     - Where to place each component (x, y coordinates)          │
│     - What rotation/orientation to use                          │
│     - Logical grouping (power section, IO section, etc.)        │
│                                                                  │
│  2. Wire routing paths                                           │
│     - Which pin connects to which pin                            │
│     - Path coordinates for each wire segment                    │
│     - Avoiding visual clutter                                   │
│                                                                  │
│  3. Design patterns                                              │
│     - Standard subcircuit arrangements                          │
│     - Power distribution topology                                │
│     - Connector/interface placement                             │
│                                                                  │
│  SOLUTION: Template-based assembly + coordinate calculation     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Integration Architecture

### Extension-Based Approach

```
┌─────────────────────────────────────────────────────────────────┐
│                    Electronics Agent Kit                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │        AI Agent (OpenCode/Antigravity/Claude)              │ │
│  │                                                            │ │
│  │  • Understands user requirements                           │ │
│  │  • Selects components from LCSC                           │ │
│  │  • Calculates placement coordinates                       │ │
│  │  • Generates wire routing paths                           │ │
│  │  • Produces API call sequences                            │ │
│  └──────────────────────────┬─────────────────────────────────┘ │
│                             │                                    │
│                             ▼                                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │           EasyEDA Pro Extension (runs in editor)           │ │
│  │                                                            │ │
│  │  • Receives commands from AI                               │ │
│  │  • Executes eda.* API calls                               │ │
│  │  • Reports results back                                    │ │
│  │  • Provides live feedback                                  │ │
│  └──────────────────────────┬─────────────────────────────────┘ │
│                             │                                    │
│                             ▼                                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              EasyEDA Pro Application                       │ │
│  │                                                            │ │
│  │  • Schematic editor with full API access                  │ │
│  │  • PCB editor with full API access                        │ │
│  │  • Component library (LCSC integrated)                    │ │
│  │  • Manufacturing export (JLCPCB native)                   │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## EasyEDA Pro API Reference

### Global Object: `eda`

The extension API is accessed through the global `eda` object:

```typescript
// Document Tree Management
eda.dmt_Project      // Project operations
eda.dmt_Schematic    // Schematic management
eda.dmt_Pcb          // PCB management
eda.dmt_Board        // Board (schematic+PCB pair) management
eda.dmt_EditorControl // Editor tab/window control

// Schematic Operations
eda.sch_PrimitiveComponent   // Place components, net flags, ports
eda.sch_PrimitiveWire        // Create/modify wires
eda.sch_PrimitiveText        // Text annotations
eda.sch_Netlist              // Netlist operations
eda.sch_Drc                  // Electrical rules check
eda.sch_Document             // Save, export

// PCB Operations
eda.pcb_PrimitiveComponent   // Footprint placement
eda.pcb_PrimitivePad         // Pad operations
eda.pcb_PrimitiveVia         // Via placement
eda.pcb_PrimitiveLine        // Traces/tracks
eda.pcb_PrimitivePour        // Copper pour
eda.pcb_Layer                // Layer management
eda.pcb_Net                  // Net management
eda.pcb_Drc                  // Design rules check
eda.pcb_ManufactureData      // Gerber/BOM export

// Component Library
eda.lib_Device       // Device (symbol+footprint) search
eda.lib_Symbol       // Symbol library
eda.lib_Footprint    // Footprint library
eda.lib_3DModel      // 3D model library

// System
eda.sys_Dialog       // User dialogs
eda.sys_FileSystem   // File operations
eda.sys_Log          // Logging
```

### Key API Examples

```typescript
// Create a project
const projectUuid = await eda.dmt_Project.createProject("My Project");

// Search for a component
const results = await eda.lib_Device.search("ESP32-S3");
const esp32 = results[0];

// Place component on schematic at (1000, 500)
const component = await eda.sch_PrimitiveComponent.create(
  { libraryUuid: esp32.libraryUuid, uuid: esp32.uuid },
  1000, 500,    // x, y coordinates
  undefined,     // subpart
  0,             // rotation (0, 90, 180, 270)
  false,         // mirror
  true,          // add to BOM
  true           // add to PCB
);

// Create power symbol
await eda.sch_PrimitiveComponent.createNetFlag(
  'Ground',      // Power, Ground, AnalogGround, ProtectGround
  'GND',         // net name
  1000, 200      // x, y
);

// Draw wire connecting pins
await eda.sch_PrimitiveWire.create(
  [1050, 500, 1050, 400, 1200, 400],  // polyline: [x1,y1, x2,y2, ...]
  'VCC'          // net name (optional)
);

// Save document
await eda.sch_Document.save();
```

---

## Design Philosophy

### Agent Specialization

Each agent focuses on one domain with deep expertise:

```
schematic-agent  →  Circuit design via EasyEDA API
pcb-agent        →  Board layout via EasyEDA API
firmware-agent   →  Embedded code with PlatformIO
verification-agent → DRC/ERC validation
bom-agent        →  LCSC sourcing, JLCPCB optimization
```

### Coordinate-Based Design

Schematic coordinates in EasyEDA Pro:
- Units: 0.01 inch (100 units = 1 inch)
- Origin: Top-left of canvas
- Y-axis: Positive downward

PCB coordinates:
- Units: mil (0.001 inch)
- Origin: Board origin point

---

## Directory Structure

```
electronics-agent-kit/
├── .agent/
│   ├── agents/
│   │   ├── schematic-agent.md      # EasyEDA schematic operations
│   │   ├── pcb-agent.md            # PCB layout and routing
│   │   ├── firmware-agent.md       # PlatformIO/Arduino/ESP-IDF
│   │   ├── verification-agent.md   # DRC/ERC validation
│   │   └── bom-agent.md            # LCSC/JLCPCB optimization
│   │
│   ├── skills/
│   │   ├── easyeda-api/
│   │   │   └── SKILL.md            # EasyEDA Pro API reference
│   │   └── platformio/
│   │       └── SKILL.md            # PlatformIO reference
│   │
│   ├── workflows/
│   │   ├── new-project.md          # Create new electronics project
│   │   ├── verify.md               # Run DRC/ERC validation
│   │   └── manufacture.md          # Generate JLCPCB files
│   │
│   └── ARCHITECTURE.md             # This file
│
├── docs/
│   └── ROADMAP.md                  # Development roadmap
│
└── extension/                      # EasyEDA Pro extension source
    ├── src/
    │   └── index.ts
    ├── extension.json
    └── package.json
```

---

## Agents

### schematic-agent

**Purpose:** Circuit design and schematic capture in EasyEDA Pro.

**API Access:**
- `eda.sch_PrimitiveComponent` - Component placement
- `eda.sch_PrimitiveWire` - Wire routing
- `eda.sch_PrimitiveText` - Annotations
- `eda.lib_Device` - Component search

**Capabilities:**
- Create schematics with programmatic component placement
- Route wires between pins
- Add power/ground symbols
- Component selection from LCSC library
- Net naming and organization

### pcb-agent

**Purpose:** PCB layout and routing in EasyEDA Pro.

**API Access:**
- `eda.pcb_PrimitiveComponent` - Footprint placement
- `eda.pcb_PrimitiveLine` - Trace routing
- `eda.pcb_PrimitiveVia` - Via placement
- `eda.pcb_PrimitivePour` - Copper pour
- `eda.pcb_Layer` - Layer management

**Capabilities:**
- Component placement optimization
- Trace routing
- Power plane management
- Design rule configuration

### firmware-agent

**Purpose:** Embedded firmware development with PlatformIO.

**Capabilities:**
- Project setup and configuration
- Peripheral driver development
- RTOS task management
- Build and upload

**Skills:** platformio, embedded-c

### verification-agent

**Purpose:** Design validation and quality assurance.

**API Access:**
- `eda.sch_Drc` - Electrical rules check
- `eda.pcb_Drc` - Design rules check

**Capabilities:**
- ERC (Electrical Rules Check)
- DRC (Design Rules Check)
- Pre-manufacturing validation

### bom-agent

**Purpose:** Bill of Materials and JLCPCB optimization.

**API Access:**
- `eda.lib_Device` - Component lookup
- `eda.sch_ManufactureData` - BOM export

**Capabilities:**
- LCSC part number lookup
- Basic vs Extended part optimization
- Cost analysis
- Stock availability check

---

## Workflows

### /new-project

Creates a new EasyEDA Pro project with:
- Schematic with initial setup
- PCB with board outline
- Optional PlatformIO firmware project
- JLCPCB-ready configuration

### /verify

Runs comprehensive validation:
- ERC on schematic
- DRC on PCB
- JLCPCB manufacturing rules
- Error categorization and fixes

### /manufacture

Generates JLCPCB manufacturing files:
- Gerber files
- Drill files
- BOM (JLCPCB format with LCSC part numbers)
- Component placement (CPL)

---

## Extension Development

### Building the Extension

```bash
cd extension/
npm install
npm run build
```

### Installing in EasyEDA Pro

1. Open EasyEDA Pro
2. Go to Extensions menu
3. Install from file: `build/dist/electronics-agent-kit.zip`

### Extension Communication

The extension can communicate with external AI agents via:
1. WebSocket (`eda.sys_WebSocket`)
2. File system (`eda.sys_FileSystem`)
3. IFrame messaging (`eda.sys_IFrame`)

---

## References

- EasyEDA Pro API Docs: https://prodocs.easyeda.com/en/api/guide/
- EasyEDA Pro SDK: https://github.com/easyeda/pro-api-sdk
- API Type Definitions: `@jlceda/pro-api-types`
- PlatformIO Documentation: https://docs.platformio.org/
- JLCPCB: https://jlcpcb.com/
- LCSC: https://lcsc.com/

---

## Version

- Kit Version: 0.2.0
- EasyEDA Pro Target: 2.2.x
- API Types: @jlceda/pro-api-types ^0.1.175
- PlatformIO Target: 6.x
