# Electronics Agent Kit

AI-powered agents for electronics engineering: schematics, PCB layout, firmware, and manufacturing.

> Bring AI-assisted development to electronics engineering with EasyEDA Pro and PlatformIO.

**Status:** v0.2.0-dev - EasyEDA Pro integration. See [ROADMAP](docs/ROADMAP.md) for development plans.

## Overview

The Electronics Agent Kit provides specialized AI agents, skills, and workflows for:

- **Schematic Design** - Circuit capture with EasyEDA Pro
- **PCB Layout** - Board design, routing, and DRC
- **Firmware Development** - Embedded code with PlatformIO
- **Manufacturing** - Native JLCPCB integration for ordering

## Why EasyEDA Pro?

EasyEDA Pro provides the **complete programmatic API** that enables AI-assisted schematic generation:

| Capability | EasyEDA Pro | Other Tools |
|------------|-------------|-------------|
| Create schematic components | **Full API** | Limited/None |
| Draw wires programmatically | **Full API** | Limited/None |
| Search LCSC component library | **Native** | Manual |
| Order PCBs | **One-click JLCPCB** | Export + Upload |
| SMT Assembly | **Native integration** | Manual BOM/CPL |

## Quick Start

### 1. Clone the Kit

```bash
git clone https://github.com/o2scale/electronics-agent-kit.git
cd electronics-agent-kit
git checkout easyeda  # EasyEDA Pro branch
```

### 2. Copy to Your Project

Copy the `.agent` folder to your electronics project:

```bash
cp -r .agent /path/to/your/project/
```

### 3. Install EasyEDA Pro

Download from [easyeda.com/pro](https://easyeda.com/page/pro) (free).

### 4. Use with AI Coding Assistant

The agents will be available in AI coding assistants that support agent kits:

```
User: Create a new ESP32 temperature sensor project

Agent: I'll use schematic-agent to design the circuit...
       
       Searching LCSC for ESP32-S3-WROOM...
       Found C2913202 - placing component at (2000, 1500)
       Adding decoupling capacitors...
       Connecting power rails...
```

## What's Included

### Agents

| Agent | Purpose |
|-------|---------|
| `schematic-agent` | EasyEDA Pro schematic design, LCSC component selection, ERC |
| `pcb-agent` | PCB layout, routing, DRC, JLCPCB manufacturing |
| `firmware-agent` | PlatformIO, Arduino, ESP-IDF, STM32 |
| `verification-agent` | DRC/ERC validation, manufacturing prep |
| `bom-agent` | Bill of Materials, LCSC/JLCPCB optimization |

### Skills

| Skill | Purpose |
|-------|---------|
| `easyeda-api` | Complete EasyEDA Pro Extension API reference |
| `platformio` | PlatformIO project setup, build, and debugging |

### Workflows

| Workflow | Purpose |
|----------|---------|
| `/new-project` | Create new electronics project in EasyEDA Pro |
| `/verify` | Run DRC/ERC validation on designs |
| `/manufacture` | Order PCBs and assembly from JLCPCB |

## Architecture

```
electronics-agent-kit/
└── .agent/
    ├── ARCHITECTURE.md           # Design philosophy and overview
    ├── agents/
    │   ├── schematic-agent.md    # EasyEDA Pro schematic design
    │   ├── pcb-agent.md          # EasyEDA Pro PCB layout
    │   ├── firmware-agent.md     # PlatformIO embedded dev
    │   ├── verification-agent.md # DRC/ERC validation
    │   └── bom-agent.md          # LCSC/JLCPCB BOM management
    ├── skills/
    │   ├── easyeda-api/SKILL.md  # EasyEDA Pro API reference
    │   └── platformio/SKILL.md   # PlatformIO reference
    └── workflows/
        ├── new-project.md        # Create project
        ├── verify.md             # Run verification
        └── manufacture.md        # Order from JLCPCB
```

## EasyEDA Pro API Highlights

### Programmatic Schematic Generation

```typescript
// Search LCSC for components
const esp32 = await eda.lib_Device.search('ESP32-S3-WROOM');

// Place component
const mcu = await eda.sch_PrimitiveComponent.create(
  { libraryUuid: esp32[0].libraryUuid, uuid: esp32[0].uuid },
  2000, 1500,    // x, y coordinates
  undefined, 0,  // subpart, rotation
  false,         // mirror
  true, true     // addToBom, addToPcb
);

// Add power symbols
await eda.sch_PrimitiveComponent.createNetFlag('Power', '3V3', 1500, 1000);
await eda.sch_PrimitiveComponent.createNetFlag('Ground', 'GND', 1500, 2000);

// Draw wires
await eda.sch_PrimitiveWire.create([1500, 1100, 1500, 1200], '3V3');
```

### Native JLCPCB Integration

```typescript
// One-click ordering (via GUI)
// File → Order PCB → Order at JLCPCB

// Or export for other fabs
await eda.pcb_ManufactureData.exportGerber({...});
await eda.pcb_ManufactureData.exportDrill({...});
```

## JLCPCB Cost Optimization

The BOM agent optimizes for JLCPCB assembly costs:

| Part Category | Assembly Fee | Strategy |
|---------------|-------------|----------|
| **Basic Parts** | FREE | Maximize usage |
| **Extended Parts** | $3/type | Minimize unique parts |

Common basic parts (free assembly):
- 10k resistor 0402: `C25804`
- 100nF capacitor 0402: `C1525`
- 10µF capacitor 0805: `C15849`
- AMS1117-3.3 LDO: `C126438`

## Example Usage

### Create a New Project

```
User: Create a new ESP32-S3 project with USB-C and an I2C sensor

Agent: Creating EasyEDA Pro project...
       
       1. Created project "ESP32-S3 Sensor"
       2. Added schematic with:
          - ESP32-S3-WROOM-1 (C2913202)
          - USB-C connector (C2927038)
          - I2C header with pull-ups
          - 3.3V LDO power supply
       3. All components have LCSC part numbers
       
       Ready for PCB layout!
```

### Run Verification

```
User: Check my design for errors

Agent: Running verification...

       === ERC Results ===
       Errors:   0
       Warnings: 2

       [WARN] Input pin R1.1 not driven (OK if intentional)
       [WARN] Unused GPIO pins (normal for dev board)
       
       === BOM Verification ===
       Components: 25
       All have LCSC part numbers ✓
       Basic parts: 20 (80%)
       Extended parts: 5 (20%)
       
       Design is ready for manufacturing!
```

### Order Manufacturing

```
User: Order from JLCPCB

Agent: Preparing JLCPCB order...

       Board: 50x40mm, 2-layer, 1.6mm
       Components: 25 (20 basic, 5 extended)
       
       Estimated cost (5 boards + assembly):
       - PCB fabrication: $5
       - SMT setup: $8
       - Extended parts: $15
       - Components: ~$12
       - Shipping: ~$20
       -----------------------
       Total: ~$60
       
       Open EasyEDA Pro and click:
       File → Order PCB → Order at JLCPCB
```

## Requirements

### For Hardware Design
- [EasyEDA Pro](https://easyeda.com/page/pro) - Free download
- Internet connection (cloud-based projects)

### For Firmware Development
- [PlatformIO](https://platformio.org/) - Embedded development platform
- Python 3.x (for PlatformIO)

### Install PlatformIO

```bash
pip install platformio
```

## Supported Platforms

### Hardware (EasyEDA Pro)
- 2-layer and multi-layer boards
- Native JLCPCB manufacturing
- LCSC component library (millions of parts)

### Firmware (PlatformIO)
- **ESP32** - ESP32, ESP32-S3, ESP32-C3, ESP32-C6
- **STM32** - Nucleo, Blue Pill, custom boards
- **RP2040** - Raspberry Pi Pico, Pico W
- **AVR** - Arduino Uno, Nano, Mega

## Branch Structure

```
main ────────────► Original v0.1.0 (general purpose)
  │
  └── kicad ─────► KiCad-focused implementation (archived)
        │
        └── easyeda ► EasyEDA Pro integration (active development)
```

## Contributing

Contributions welcome! Areas to expand:

- [ ] Template library (subcircuit patterns)
- [ ] More workflow templates
- [ ] Extension scaffolding for EasyEDA Pro
- [ ] Additional MCU platform support
- [ ] Simulation integration

## License

MIT License - see [LICENSE](LICENSE) for details.

## Related Projects

- [EasyEDA Pro](https://easyeda.com/page/pro) - Professional EDA with JLCPCB integration
- [JLCPCB](https://jlcpcb.com/) - PCB manufacturing and assembly
- [LCSC](https://lcsc.com/) - Electronic components
- [PlatformIO](https://platformio.org/) - Embedded development platform
- [OpenCode](https://opencode.ai/) - AI coding assistant

---

Built with AI for electronics engineers.
