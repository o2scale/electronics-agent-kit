---
description: Generate manufacturing files and order PCBs from JLCPCB. Native integration exports Gerbers, BOM, and pick-place files, with one-click ordering.
---

# /manufacture - Order PCB Manufacturing

$ARGUMENTS

---

## Task

This command prepares and submits PCB manufacturing orders to JLCPCB.

### EasyEDA Pro Advantage

EasyEDA Pro has **native JLCPCB integration**:
- One-click PCB ordering
- Automatic Gerber generation
- BOM and CPL auto-generated for assembly
- No file format conversion needed

### Steps:

1. **Pre-flight Check**
   - Run ERC verification
   - Run DRC verification
   - Verify all components have LCSC part numbers
   - Abort if errors found (unless --force)

2. **Order PCB (Native Integration)**

   In EasyEDA Pro GUI:
   - **File → Order PCB → Order at JLCPCB**
   
   Or via API for automation:
   ```typescript
   // Export manufacturing data
   await eda.pcb_ManufactureData.exportGerber({
     // Gerber options
   });
   
   await eda.pcb_ManufactureData.exportDrill({
     // Drill options
   });
   ```

3. **Add Assembly (Optional)**

   If SMT assembly is needed:
   - **Order PCB → Add Assembly**
   - BOM auto-generated from schematic
   - CPL auto-generated from PCB placement
   - Parts matched to LCSC inventory

4. **Review Order**
   - Board dimensions and layer count
   - Component count and cost
   - Basic vs Extended parts breakdown
   - Delivery estimate

5. **Submit Order**
   - Confirm payment
   - Receive order confirmation
   - Track manufacturing progress

---

## Usage Examples

```
/manufacture                    # Order via JLCPCB (native)
/manufacture --assembly         # Include SMT assembly
/manufacture --export-only      # Export files without ordering
/manufacture --verify-first     # Run full verification before export
/manufacture --force            # Skip verification
```

---

## Native JLCPCB Integration

### One-Click Order Flow

```
EasyEDA Pro → JLCPCB
     ↓
1. Automatic Gerber/Drill generation
2. Automatic design rule validation
3. Instant price quote
4. Payment
5. Manufacturing
6. Shipping
```

### Assembly Integration

When adding assembly:

1. **BOM Export** - Auto-generated from schematic
   - All components with LCSC part numbers
   - Quantities calculated automatically
   - Basic/Extended parts identified

2. **CPL Export** - Auto-generated from PCB
   - Component positions (X, Y)
   - Rotation values
   - Layer assignment (top/bottom)

3. **Parts Matching**
   - LCSC parts verified in stock
   - Pricing calculated
   - Substitutions suggested if needed

---

## Manual Export (If Needed)

For other fabs or archives, export manually:

### Export Gerbers

```typescript
// Via EasyEDA Pro API
await eda.pcb_ManufactureData.exportGerber({
  outputPath: './gerbers/',
  layers: ['F.Cu', 'B.Cu', 'F.SilkS', 'B.SilkS', 'F.Mask', 'B.Mask', 'Edge.Cuts']
});
```

### Export Drill Files

```typescript
await eda.pcb_ManufactureData.exportDrill({
  outputPath: './gerbers/',
  format: 'excellon',
  units: 'mm'
});
```

---

## Output Structure (Manual Export)

```
output/
├── gerbers/
│   ├── project-F_Cu.gtl
│   ├── project-B_Cu.gbl
│   ├── project-F_SilkS.gto
│   ├── project-B_SilkS.gbo
│   ├── project-F_Mask.gts
│   ├── project-B_Mask.gbs
│   ├── project-Edge_Cuts.gm1
│   ├── project-PTH.drl
│   └── project-NPTH.drl
├── gerbers.zip                 # Ready for upload
├── bom/
│   └── jlcpcb_bom.csv         # JLCPCB format BOM
└── assembly/
    └── jlcpcb_cpl.csv         # JLCPCB format CPL
```

---

## JLCPCB BOM Format

Auto-generated format:

```csv
Comment,Designator,Footprint,LCSC Part#
10k,R1 R2 R3,0402,C25804
100nF,C1 C2 C3 C4,0402,C1525
ESP32-S3-WROOM-1,U1,ESP32-S3-WROOM-1,C2913202
```

## JLCPCB CPL Format

Auto-generated format:

```csv
Designator,Mid X,Mid Y,Layer,Rotation
R1,10.5,20.3,top,0
C1,15.2,25.1,top,90
U1,50.0,50.0,top,0
```

---

## Cost Estimation

### PCB Fabrication (5 boards, 100x100mm)

| Spec | Cost |
|------|------|
| 2-layer, 1.6mm, HASL | ~$2-5 |
| 4-layer, 1.6mm, HASL | ~$10-15 |
| + Lead-free HASL | +$5 |
| + ENIG | +$10 |

### SMT Assembly

| Item | Cost |
|------|------|
| Setup fee | $8.00 |
| Basic parts | FREE (per part type) |
| Extended parts | $3.00 per unique type |
| Assembly fee | ~$0.0017/joint |

### Example: 5 boards × 30 components

```
PCB (2-layer):     $5.00
Setup:             $8.00
Extended (8):      $24.00
Assembly:          ~$2.50
Components:        [varies]
Shipping:          $15-30
------------------------
Total:             ~$55-70 + components
```

---

## Pre-Order Checklist

Before ordering, verify:

- [ ] DRC passes with 0 errors
- [ ] ERC passes with 0 errors
- [ ] All components have LCSC part numbers
- [ ] All LCSC parts are in stock
- [ ] Board dimensions are correct
- [ ] Layer count is appropriate
- [ ] Surface finish selected (HASL/ENIG)
- [ ] Silkscreen is readable
- [ ] Fiducials present (3+ for assembly)
- [ ] Special requirements noted (if any)

---

## Agents Used

- `verification-agent` - Pre-flight DRC/ERC
- `pcb-agent` - Manufacturing file preparation
- `bom-agent` - BOM verification and cost estimation
