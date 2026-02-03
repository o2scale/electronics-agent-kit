# Electronics Agent Kit - Development Roadmap

> Roadmap for AI-powered electronics engineering with EasyEDA Pro

## Vision

Build an AI agent system that can create complete electronics projects - from schematic to manufactured PCB - using EasyEDA Pro's comprehensive API and JLCPCB's manufacturing integration.

---

## Platform Choice: EasyEDA Pro

### Why EasyEDA Pro over KiCad?

| Aspect | EasyEDA Pro | KiCad |
|--------|-------------|-------|
| Schematic API | **Full CRUD** | Read-only |
| Component placement | **Programmatic** | Not available |
| Wire routing | **Programmatic** | Not available |
| PCB API | **Full CRUD** | 80% coverage |
| Component library | **LCSC integrated** | Manual import |
| Manufacturing | **JLCPCB native** | Export + upload |
| Price | Free | Free |

**Bottom line:** EasyEDA Pro's Extension API allows programmatic schematic creation, which was the major blocker with KiCad.

---

## Phase 1: Foundation (Current)

**Status:** Complete

### Goals
- [x] Analyze EasyEDA Pro API capabilities
- [x] Update architecture documentation
- [x] Create EasyEDA API skill documentation
- [x] Update agents for EasyEDA Pro
- [x] Build basic extension scaffold

### Deliverables
1. **easyeda-api skill** - Comprehensive API reference for agents (`/.agent/skills/easyeda-api/SKILL.md`)
2. **Updated agents** - schematic, pcb, bom, verification agents using EasyEDA API
3. **Extension scaffold** - Basic EasyEDA Pro extension structure (`/extension/`)

---

## Phase 2: Schematic Generation

**Status:** Complete

### Goals
- [x] Implement component placement algorithm
- [x] Implement wire routing algorithm
- [x] Create subcircuit template library
- [x] Build schematic assembly system

### Key Challenges

#### 1. Coordinate Calculation
The AI needs to determine WHERE to place components:

```
Input: "ESP32 with USB-C power and I2C sensor"

AI must calculate:
- ESP32 position: (2000, 1500)
- USB-C connector: (500, 1500)  
- Voltage regulator: (1000, 1500)
- I2C sensor: (3000, 1500)
- Decoupling caps: near each IC
- Power/ground symbols: appropriate locations
```

#### 2. Wire Path Calculation
The AI needs to determine wire paths:

```
Connect ESP32.VCC to Regulator.OUT:
- Start: (2000, 1400)  // ESP32 VCC pin
- Path: [(2000, 1200), (1200, 1200), (1200, 1400)]
- End: (1100, 1400)    // Regulator OUT pin
```

### Approach: Template-Based Assembly

```
┌─────────────────────────────────────────────────────────────────┐
│                 TEMPLATE-BASED ASSEMBLY                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Subcircuit Templates                                         │
│     ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│     │ USB-C Power  │  │ ESP32 Basic  │  │ I2C Sensor   │       │
│     │ - Connector  │  │ - MCU        │  │ - Sensor     │       │
│     │ - ESD prot   │  │ - Crystal    │  │ - Pullups    │       │
│     │ - Regulator  │  │ - Caps       │  │ - Connector  │       │
│     └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                                  │
│  2. AI selects and arranges templates                           │
│     - Horizontal flow: Power → MCU → Peripherals                │
│     - Grid-based placement                                       │
│     - Standard spacing                                           │
│                                                                  │
│  3. AI connects templates via net names                         │
│     - Power nets: VCC, GND, 3V3                                 │
│     - Signal nets: SDA, SCL, TX, RX                            │
│     - Auto-wire between matching net names                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Template Library (Initial Set)

| Template | Components | Nets Exposed |
|----------|------------|--------------|
| USB-C Power (5V) | USB-C, ESD, 5V reg | VIN, 5V, GND |
| USB-C Power (3.3V) | USB-C, ESD, 3.3V reg | VIN, 3V3, GND |
| ESP32-S3 Minimal | ESP32-S3, crystal, caps | 3V3, GND, GPIOs |
| ESP32-C3 Minimal | ESP32-C3, crystal, caps | 3V3, GND, GPIOs |
| I2C Sensor | Generic sensor, pullups | 3V3, GND, SDA, SCL |
| SPI Device | Generic device, caps | 3V3, GND, MOSI, MISO, SCK, CS |
| UART Interface | Level shifter, ESD | TX, RX, GND |
| LED Indicator | LED, resistor | GPIO, GND |
| Button Input | Button, debounce | GPIO, GND |
| Power LED | LED, resistor | VIN, GND |

---

## Phase 3: PCB Generation

**Status:** Complete

### Goals
- [x] Implement component placement on PCB
- [x] Implement basic trace routing
- [x] Copper pour generation
- [x] Design rule configuration

### Deliverables
1. **PCB Layout Module** (`/extension/src/pcb-layout/`)
   - `types.ts` - DesignRules, NetClass, BoardOutline, JLCPCB presets
   - `board.ts` - Board outline, mounting holes, fiducials
   - `placement.ts` - Component placement algorithms
   - `routing.ts` - Trace routing helpers (L-route, 45°, differential pairs)
   - `pours.ts` - Copper pour generation, via stitching

### Approach

1. **Import from schematic** - Use EasyEDA's built-in update PCB
2. **Component placement** - Grid-based initial placement
3. **Trace routing** - Use EasyEDA's auto-router + manual cleanup
4. **Pour creation** - Ground/power planes via API

---

## Phase 4: Manufacturing Integration

**Status:** Complete

### Goals
- [x] Automated Gerber generation
- [x] JLCPCB BOM optimization
- [x] CPL file generation
- [x] Design validation
- [ ] Cost estimation (future)

### Deliverables
1. **Manufacturing Module** (`/extension/src/manufacturing/`)
   - `types.ts` - GerberOptions, BomOptions, CplOptions, presets
   - `export.ts` - Export functions for all file types
   - `validation.ts` - Pre-export design validation

### Key Features
- `exportJlcpcbPackage(name)` - One-command export for JLCPCB
- `validateForManufacturing()` - Check design against fab limits
- Individual exports: Gerber, BOM, CPL, 3D STEP, PDF, DXF, ODB++

### JLCPCB Integration

```typescript
// Generate manufacturing files
await eda.pcb_ManufactureData.exportGerber();
await eda.sch_ManufactureData.exportBom();

// BOM already has LCSC part numbers from component selection
// CPL positions come directly from PCB component placement
```

---

## Phase 5: AI-Extension Communication

**Status:** Planned

### Architecture Options

#### Option A: WebSocket Bridge
```
┌─────────────┐     WebSocket     ┌─────────────────────┐
│  AI Agent   │ ◄───────────────► │  EasyEDA Extension  │
│  (Claude)   │                   │  (in editor)        │
└─────────────┘                   └─────────────────────┘
```

#### Option B: File-Based Commands
```
┌─────────────┐     commands.json     ┌─────────────────────┐
│  AI Agent   │ ──────────────────►   │  EasyEDA Extension  │
│  (Claude)   │ ◄──────────────────   │  (watches file)     │
└─────────────┘     results.json      └─────────────────────┘
```

#### Option C: Copy-Paste Code Blocks
```
AI generates code block:
```typescript
// Paste this into EasyEDA extension console
await eda.sch_PrimitiveComponent.create(...);
```
User pastes into extension.
```

---

## Phase 6: Advanced Features

**Status:** Future

### Potential Features
- [ ] Simulation integration (SPICE)
- [ ] 3D model visualization
- [ ] Version control for designs
- [ ] Multi-board projects
- [ ] EMC/SI analysis guidance

---

## Success Metrics

### Phase 1
- [ ] Extension loads in EasyEDA Pro
- [ ] Can create component via API
- [ ] Can create wire via API
- [ ] Documentation complete

### Phase 2
- [ ] Can create simple schematic (MCU + power)
- [ ] 5 subcircuit templates working
- [ ] Template assembly functional

### Phase 3
- [ ] Can generate basic 2-layer PCB
- [ ] DRC passes
- [ ] Gerbers valid

### Phase 4
- [ ] Can upload to JLCPCB
- [ ] BOM matches inventory
- [ ] Cost estimate accurate

---

## Timeline (Estimated)

| Phase | Duration | Target |
|-------|----------|--------|
| Phase 1: Foundation | 1 week | Basic extension working |
| Phase 2: Schematic | 2-3 weeks | Template-based schematic generation |
| Phase 3: PCB | 2 weeks | Basic PCB generation |
| Phase 4: Manufacturing | 1 week | JLCPCB integration |
| Phase 5: AI Comms | 1-2 weeks | Live AI control |
| Phase 6: Advanced | Ongoing | Feature additions |

---

## Resources

### Documentation
- EasyEDA Pro API: https://prodocs.easyeda.com/en/api/guide/
- API Reference: https://prodocs.easyeda.com/en/api/reference/pro-api.html
- SDK: https://github.com/easyeda/pro-api-sdk

### Type Definitions
```bash
npm install @jlceda/pro-api-types
```

### Component Library
- LCSC: https://lcsc.com/
- JLCPCB Parts: https://jlcpcb.com/parts

---

## Contributing

Areas where contributions are welcome:

1. **Subcircuit templates** - Add more common circuit patterns
2. **Placement algorithms** - Improve component arrangement
3. **Wire routing** - Better path calculation
4. **Testing** - Test with various project types
