---
description: Run DRC and ERC validation on EasyEDA Pro project. Checks schematic for electrical errors and PCB for design rule violations.
---

# /verify - Run DRC/ERC Validation

$ARGUMENTS

---

## Task

This command runs comprehensive validation on an EasyEDA Pro project.

### Steps:

1. **Locate Project**
   - Get current project info from EasyEDA Pro
   - Identify schematic(s) and PCB(s)

2. **Run ERC (Electrical Rules Check)**

   ```typescript
   // Run ERC in EasyEDA Pro
   const ercResults = await eda.sch_Drc.runDrc();
   const errors = await eda.sch_Drc.getDrcResults();
   
   // Analyze results
   const criticalErrors = errors.filter(e => e.severity === 'error');
   const warnings = errors.filter(e => e.severity === 'warning');
   
   console.log(`ERC: ${criticalErrors.length} errors, ${warnings.length} warnings`);
   ```

3. **Run DRC (Design Rules Check)**

   ```typescript
   // Run DRC in EasyEDA Pro
   const drcResults = await eda.pcb_Drc.runDrc();
   
   // DRC validates against JLCPCB manufacturing rules
   ```

4. **Verify BOM Completeness**

   ```typescript
   // Check all components have LCSC part numbers
   const components = await eda.sch_PrimitiveComponent.getAll();
   
   const missingLcsc = components.filter(c => 
     c.componentType === 'part' && !c.supplierId
   );
   
   if (missingLcsc.length > 0) {
     console.warn(`${missingLcsc.length} components missing LCSC part numbers`);
   }
   ```

5. **Report Summary**
   - Display error/warning counts
   - List critical issues
   - Suggest fixes for common problems
   - Flag missing LCSC part numbers

6. **Fix Assistance (Optional)**
   - If `--fix` flag provided
   - Attempt automatic fixes for simple issues
   - Provide step-by-step guidance for complex issues

---

## Usage Examples

```
/verify                       # Verify current project
/verify --erc-only            # Only run ERC
/verify --drc-only            # Only run DRC
/verify --bom                 # Also check BOM completeness
/verify --fix                 # Attempt to fix issues
```

---

## Common ERC Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| Pin not connected | Floating input | Connect or mark NC |
| Power pin not driven | Missing power symbol | Add VCC/GND NetFlag |
| Conflicting drivers | Multiple outputs shorted | Check schematic logic |
| Undriven input | No signal source | Add driver or pull-up/down |
| Net conflict | Accidental short | Fix wiring |

## Common DRC Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| Clearance violation | Traces too close | Increase spacing or reroute |
| Track width violation | Trace too narrow | Increase trace width |
| Via size violation | Via too small | Use larger via |
| Unconnected items | Missing routes | Complete routing |
| Silkscreen overlap | Text on pads | Move silkscreen elements |
| Board outline open | Outline not closed | Close the Edge.Cuts path |

---

## Output Format

```
=== ERC Results ===
Errors:   2
Warnings: 5

[ERROR] Pin U1.VCC not connected - power pin without supply
[ERROR] Net conflict: GND and GPIO0 shorted at (1500, 1200)
[WARN]  Input pin R1.1 not driven
...

=== DRC Results ===
Errors:   1  
Warnings: 3

[ERROR] Clearance violation at (45.2, 67.8): 0.08mm < 0.15mm minimum
[WARN]  Silkscreen overlaps pad at U1
...

=== BOM Verification ===
Components: 25
Missing LCSC: 2
  - U3 (ESP32-WROVER) - needs LCSC part number
  - J1 (Custom Header) - needs LCSC part number

=== Summary ===
Total: 3 errors, 8 warnings, 2 BOM issues
Status: FAILED - Fix errors before manufacturing
```

---

## Pre-Manufacturing Checklist

Before running `/manufacture`, ensure:

- [ ] ERC passes (0 errors)
- [ ] DRC passes (0 errors)
- [ ] All components have LCSC part numbers
- [ ] All LCSC parts are in stock
- [ ] Board outline is closed
- [ ] Fiducials present (for SMT assembly)

---

## JLCPCB Validation

EasyEDA Pro validates against JLCPCB capabilities:

| Rule | Standard | Minimum (Extra Cost) |
|------|----------|---------------------|
| Trace width | 0.15mm | 0.09mm |
| Trace spacing | 0.15mm | 0.09mm |
| Via drill | 0.3mm | 0.15mm |
| Via diameter | 0.6mm | 0.4mm |
| Hole-to-hole | 0.5mm | 0.25mm |

---

## Agents Used

- `verification-agent` - Runs checks and interprets results
- `schematic-agent` - For ERC fix suggestions
- `pcb-agent` - For DRC fix suggestions
- `bom-agent` - For LCSC part verification
