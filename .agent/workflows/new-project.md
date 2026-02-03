---
description: Create a new electronics project in EasyEDA Pro with optional firmware. Creates project in cloud or local workspace with schematic, PCB, and optional PlatformIO firmware.
---

# /new-project - Create Electronics Project

$ARGUMENTS

---

## Task

This command creates a new electronics project with proper structure.

### Steps:

1. **Gather Requirements**
   - Project name and description
   - Include firmware? (PlatformIO)
   - MCU platform (if firmware)
   - Project type (prototype, production)

2. **Create EasyEDA Pro Project**

   Using the EasyEDA Pro Extension API:

   ```typescript
   // Create project in EasyEDA Pro
   const projectUuid = await eda.dmt_Project.createProject(
     'Project Name',           // friendly name
     'project-name',           // project name (slug)
     undefined,                // teamUuid (personal)
     undefined,                // folderUuid
     'Project description'     // description
   );

   // Create schematic
   const schematicUuid = await eda.dmt_Schematic.createSchematic(
     'Main Board'              // board name
   );

   // Create first schematic page
   const pageUuid = await eda.dmt_Schematic.createSchematicPage(schematicUuid);

   // Create PCB (linked to schematic via board name)
   const pcbUuid = await eda.dmt_Pcb.createPcb('Main Board');

   // Open schematic in editor
   await eda.dmt_EditorControl.openDocument(schematicUuid);
   ```

3. **Local Firmware Directory (Optional)**

   If firmware is requested, create local directory structure:

   ```
   project-name-firmware/
   ├── platformio.ini
   ├── src/
   │   └── main.cpp
   ├── include/
   ├── lib/
   └── test/
   ```

4. **Create Documentation**
   - Project README with structure overview
   - Add .gitignore for build artifacts

---

## Usage Examples

```
/new-project blink-led
/new-project sensor-hub --firmware esp32
/new-project power-supply --no-firmware
/new-project usb-device --firmware stm32
```

---

## EasyEDA Pro Project Structure

Projects in EasyEDA Pro are cloud-based:

```
EasyEDA Pro Project (Cloud)
├── Schematic(s)
│   ├── Page 1
│   ├── Page 2 (if hierarchical)
│   └── ...
├── PCB(s)
│   └── Main Board
└── Symbol/Footprint Libraries (optional)
```

Local companion files:

```
project-name/
├── firmware/              # If firmware requested
│   ├── platformio.ini
│   ├── src/
│   │   └── main.cpp
│   ├── include/
│   ├── lib/
│   └── test/
├── docs/
│   └── README.md
└── .gitignore
```

---

## Project Templates

### Basic MCU Project

```typescript
// 1. Create project
const project = await eda.dmt_Project.createProject('My Project');

// 2. Create schematic and PCB
const sch = await eda.dmt_Schematic.createSchematic('Main');
const pcb = await eda.dmt_Pcb.createPcb('Main');

// 3. Open schematic
await eda.dmt_EditorControl.openDocument(sch);

// 4. Add initial components
const mcu = await eda.lib_Device.search('ESP32-S3-WROOM');
await eda.sch_PrimitiveComponent.create(
  { libraryUuid: mcu[0].libraryUuid, uuid: mcu[0].uuid },
  2000, 1500
);

// 5. Add power symbols
await eda.sch_PrimitiveComponent.createNetFlag('Power', '3V3', 1500, 1000);
await eda.sch_PrimitiveComponent.createNetFlag('Ground', 'GND', 1500, 2000);
```

### Power Supply Project

```typescript
// USB-C input with 3.3V LDO output
const usbc = await eda.lib_Device.search('USB-C-16P');
const ldo = await eda.lib_Device.search('AMS1117-3.3');
// ... place and connect
```

---

## PlatformIO Configuration

### ESP32

```ini
[env:esp32]
platform = espressif32
board = esp32-s3-devkitc-1
framework = arduino

monitor_speed = 115200

lib_deps = 
    ; Add libraries here
```

### STM32

```ini
[env:stm32]
platform = ststm32
board = bluepill_f103c8
framework = arduino

upload_protocol = stlink

lib_deps =
    ; Add libraries here
```

### RP2040

```ini
[env:pico]
platform = raspberrypi
board = pico
framework = arduino

lib_deps =
    ; Add libraries here
```

---

## Agents Used

- `schematic-agent` - For schematic setup and initial components
- `pcb-agent` - For PCB initialization  
- `firmware-agent` - For PlatformIO initialization (if requested)
