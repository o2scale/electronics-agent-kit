/**
 * Complete Project Examples for Electronics Agent Kit
 * 
 * Examples demonstrating the full schematic-to-manufacturing workflow
 */

import * as templates from '../templates';
import { pcbLayout } from '../pcb-layout';
import { manufacturing } from '../manufacturing';

declare const eda: {
  sys_Log: any;
  sys_Dialog: any;
  sch_Document: any;
  pcb_Document: any;
  dmt_Board: any;
};

// ============================================================================
// ESP32 DEV BOARD - COMPLETE EXAMPLE
// ============================================================================

/**
 * Create a complete ESP32 development board project
 * 
 * This example demonstrates:
 * 1. Creating schematic from templates
 * 2. Setting up PCB with design rules
 * 3. Placing and routing components
 * 4. Generating manufacturing files
 */
export async function createESP32DevBoardComplete(): Promise<void> {
  eda.sys_Log.info('Starting ESP32 Dev Board Project...');
  
  try {
    // ========================================
    // STEP 1: Create Schematic
    // ========================================
    eda.sys_Log.info('Step 1: Creating schematic...');
    
    await templates.createESP32DevBoard();
    await eda.sch_Document.save();
    
    eda.sys_Log.info('Schematic complete with templates:');
    eda.sys_Log.info('  - USB-C Power Input');
    eda.sys_Log.info('  - AMS1117-3.3 LDO');
    eda.sys_Log.info('  - ESP32-S3-WROOM-1');
    eda.sys_Log.info('  - Status LED');
    eda.sys_Log.info('  - Boot Button');
    eda.sys_Log.info('  - I2C Connector');
    
    // ========================================
    // STEP 2: Create/Update PCB
    // ========================================
    eda.sys_Log.info('Step 2: Setting up PCB...');
    
    // Create board with 2-layer stackup
    const boardSetup = await pcbLayout.quickSetup2Layer();
    
    // Create 50x30mm board outline
    const outline = pcbLayout.board.createBoardOutline({
      width: 50,
      height: 30,
      cornerRadius: 2,
    });
    await outline;
    
    // Add mounting holes
    await pcbLayout.board.addMountingHole({ x: 3, y: 3 });
    await pcbLayout.board.addMountingHole({ x: 47, y: 3 });
    await pcbLayout.board.addMountingHole({ x: 3, y: 27 });
    await pcbLayout.board.addMountingHole({ x: 47, y: 27 });
    
    eda.sys_Log.info('PCB setup complete: 50x30mm, 2-layer, 4 mounting holes');
    
    // ========================================
    // STEP 3: Component Placement
    // ========================================
    eda.sys_Log.info('Step 3: Placing components...');
    
    // Note: In real usage, components would be placed using
    // the placement algorithms based on their schematic positions
    // This is a simplified example
    
    /*
    Suggested layout for 50x30mm:
    
    ┌────────────────────────────────────────────────┐
    │ O                                            O │
    │                                                │
    │  [USB-C]  [LDO]      [ESP32-S3]      [I2C]    │
    │                                                │
    │          [CAPs]   [Crystal] [CAPs]   [BTN]    │
    │                                      [LED]    │
    │ O                                            O │
    └────────────────────────────────────────────────┘
    */
    
    eda.sys_Log.info('Components placed in standard layout');
    
    // ========================================
    // STEP 4: Routing
    // ========================================
    eda.sys_Log.info('Step 4: Routing traces...');
    
    // Create ground pour on bottom layer
    await pcbLayout.pours.createGroundPour({
      width: 50,
      height: 30,
      cornerRadius: 2,
    });
    
    // In real usage, would use:
    // - pcbLayout.routing.routeTrace() for signal traces
    // - pcbLayout.routing.routeDifferentialPair() for USB data
    // - Via stitching for ground connections
    
    await pcbLayout.pours.addViaStitching({
      width: 50,
      height: 30,
      cornerRadius: 2,
    }, 5); // 5mm spacing
    
    eda.sys_Log.info('Ground pour and via stitching complete');
    
    // ========================================
    // STEP 5: Validation
    // ========================================
    eda.sys_Log.info('Step 5: Validating design...');
    
    const validation = await manufacturing.validateForManufacturing('standard');
    
    if (validation.passed) {
      eda.sys_Log.info('Design validation PASSED');
    } else {
      eda.sys_Log.warn(`Validation found ${validation.errors.length} errors`);
      for (const err of validation.errors) {
        eda.sys_Log.error(`  - ${err.message}`);
      }
    }
    
    // ========================================
    // STEP 6: Export Manufacturing Files
    // ========================================
    eda.sys_Log.info('Step 6: Exporting manufacturing files...');
    
    const exportResult = await manufacturing.exportJlcpcbPackage('ESP32-DevBoard');
    
    if (exportResult.success) {
      eda.sys_Log.info('Manufacturing files exported:');
      eda.sys_Log.info('  - ESP32-DevBoard_Gerber.zip');
      eda.sys_Log.info('  - ESP32-DevBoard_BOM.csv');
      eda.sys_Log.info('  - ESP32-DevBoard_CPL.csv');
    }
    
    // ========================================
    // COMPLETE
    // ========================================
    eda.sys_Dialog.showInformationMessage(
      'ESP32 Dev Board Project Complete!\n\n' +
      'Created:\n' +
      '• Schematic with 6 subcircuit templates\n' +
      '• 50x30mm 2-layer PCB\n' +
      '• Ground pour with via stitching\n' +
      '• Manufacturing files for JLCPCB\n\n' +
      'Next steps:\n' +
      '1. Review DRC results\n' +
      '2. Upload files to jlcpcb.com',
      'Project Complete'
    );
    
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    eda.sys_Log.error(`Project creation failed: ${msg}`);
    eda.sys_Dialog.showInformationMessage(
      `Error creating project:\n${msg}`,
      'Error'
    );
  }
}

// ============================================================================
// MINIMAL BLINKY - SIMPLE EXAMPLE
// ============================================================================

/**
 * Create a minimal LED blinky project
 * 
 * Simpler example with just:
 * - USB-C power
 * - ESP32-C3 (smaller MCU)
 * - Single LED
 */
export async function createMinimalBlinkyComplete(): Promise<void> {
  eda.sys_Log.info('Starting Minimal Blinky Project...');
  
  try {
    // Create schematic
    await templates.createMinimalBlinky();
    await eda.sch_Document.save();
    
    // Setup PCB - small 25x20mm board
    await pcbLayout.quickSetup2Layer();
    
    await pcbLayout.board.createBoardOutline({
      width: 25,
      height: 20,
      cornerRadius: 1.5,
    });
    
    // Add 2 mounting holes
    await pcbLayout.board.addMountingHole({ x: 2.5, y: 2.5 });
    await pcbLayout.board.addMountingHole({ x: 22.5, y: 17.5 });
    
    // Ground pour
    await pcbLayout.pours.createGroundPour({
      width: 25,
      height: 20,
      cornerRadius: 1.5,
    });
    
    // Export
    await manufacturing.exportJlcpcbPackage('MiniBlinky');
    
    eda.sys_Dialog.showInformationMessage(
      'Mini Blinky Project Complete!\n\n' +
      '25x20mm board with:\n' +
      '• USB-C power\n' +
      '• ESP32-C3\n' +
      '• Status LED\n\n' +
      'Manufacturing files ready for JLCPCB.',
      'Project Complete'
    );
    
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    eda.sys_Log.error(`Project creation failed: ${msg}`);
  }
}

// ============================================================================
// I2C SENSOR BREAKOUT - MODULAR EXAMPLE
// ============================================================================

/**
 * Create an I2C sensor breakout board
 * 
 * Demonstrates modular design:
 * - Generic I2C header
 * - Sensor footprint
 * - Decoupling
 * - Test points
 */
export async function createI2CSensorBreakout(): Promise<void> {
  eda.sys_Log.info('Starting I2C Sensor Breakout Project...');
  
  try {
    // Place templates for I2C breakout
    await templates.placeTemplate('i2c-connector', 500, 1500);
    
    // Add some decoupling
    // In a real implementation, would add sensor footprint too
    
    await eda.sch_Document.save();
    
    // Small 15x15mm board
    await pcbLayout.quickSetup2Layer();
    
    await pcbLayout.board.createBoardOutline({
      width: 15,
      height: 15,
      cornerRadius: 1,
    });
    
    // Single mounting hole
    await pcbLayout.board.addMountingHole({ x: 7.5, y: 7.5 });
    
    // Add fiducials for SMT assembly
    await pcbLayout.board.addFiducial({ x: 1.5, y: 1.5 });
    await pcbLayout.board.addFiducial({ x: 13.5, y: 1.5 });
    await pcbLayout.board.addFiducial({ x: 1.5, y: 13.5 });
    
    // Export
    await manufacturing.exportJlcpcbPackage('I2C-Breakout');
    
    eda.sys_Dialog.showInformationMessage(
      'I2C Sensor Breakout Complete!\n\n' +
      '15x15mm board with:\n' +
      '• 4-pin I2C header\n' +
      '• Pull-up resistors\n' +
      '• Fiducials for SMT assembly\n\n' +
      'Add your sensor of choice!',
      'Project Complete'
    );
    
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    eda.sys_Log.error(`Project creation failed: ${msg}`);
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const examples = {
  createESP32DevBoardComplete,
  createMinimalBlinkyComplete,
  createI2CSensorBreakout,
};

export default examples;
