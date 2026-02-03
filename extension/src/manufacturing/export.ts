/**
 * Manufacturing Export Functions for EasyEDA Pro
 * 
 * Wrapper functions for exporting Gerber, BOM, CPL, and other manufacturing files
 */

import {
  GerberOptions,
  BomOptions,
  CplOptions,
  Model3DOptions,
  Shell3DOptions,
  DxfOptions,
  PdfOptions,
  NetlistOptions,
  JLCPCB_PRESET,
  GENERIC_PRESET,
} from './types';

// Access EasyEDA Pro API
declare const eda: {
  pcb_ManufactureData: any;
  sys_FileSystem: any;
  sys_Dialog: any;
};

// ============================================================================
// GERBER EXPORT
// ============================================================================

/**
 * Export Gerber files for PCB manufacturing
 * 
 * @param options - Gerber export options
 * @returns Gerber ZIP file
 */
export async function exportGerber(options: GerberOptions = {}): Promise<File | undefined> {
  const unitMap = {
    'mm': 1,  // ESYS_Unit.MILLIMETER
    'inch': 2,  // ESYS_Unit.INCH
  };
  
  const file = await eda.pcb_ManufactureData.getGerberFile(
    options.fileName,
    options.colorSilkscreen ?? true,  // Default for JLCPCB
    options.unit ? unitMap[options.unit] : unitMap['mm'],
    options.digitalFormat ?? { integerNumber: 4, decimalNumber: 6 },
    options.includeFiles ? {
      metallicDrillingInformation: options.includeFiles.metallicDrillingInfo ?? true,
      nonMetallicDrillingInformation: options.includeFiles.nonMetallicDrillingInfo ?? true,
      drillTable: options.includeFiles.drillTable ?? true,
      flyingProbeTestingFile: options.includeFiles.flyingProbeTestFile ?? false,
    } : undefined,
    options.layers,
    options.objects
  );
  
  return file;
}

/**
 * Export Gerber and save to file system
 */
export async function exportGerberToFile(
  outputPath: string,
  options: GerberOptions = {}
): Promise<boolean> {
  const file = await exportGerber(options);
  if (!file) return false;
  
  const fileName = options.fileName ?? 'gerber.zip';
  return await eda.sys_FileSystem.saveFileToFileSystem(
    outputPath,
    file,
    fileName,
    true  // Force overwrite
  );
}

// ============================================================================
// BOM EXPORT
// ============================================================================

/**
 * Export BOM (Bill of Materials) file
 * 
 * @param options - BOM export options
 * @returns BOM file (xlsx or csv)
 */
export async function exportBom(options: BomOptions = {}): Promise<File | undefined> {
  const file = await eda.pcb_ManufactureData.getBomFile(
    options.fileName,
    options.fileType ?? 'csv',
    options.template,
    options.filterOptions,
    options.statistics,
    options.properties,
    options.columns
  );
  
  return file;
}

/**
 * Export BOM and save to file system
 */
export async function exportBomToFile(
  outputPath: string,
  options: BomOptions = {}
): Promise<boolean> {
  const file = await exportBom(options);
  if (!file) return false;
  
  const ext = options.fileType ?? 'csv';
  const fileName = options.fileName ?? `bom.${ext}`;
  return await eda.sys_FileSystem.saveFileToFileSystem(
    outputPath,
    file,
    fileName,
    true
  );
}

/**
 * Get available BOM templates
 */
export async function getBomTemplates(): Promise<string[]> {
  return await eda.pcb_ManufactureData.getBomTemplates();
}

// ============================================================================
// CPL (PICK AND PLACE) EXPORT
// ============================================================================

/**
 * Export CPL (Component Placement List / Pick and Place) file
 * 
 * @param options - CPL export options
 * @returns CPL file (xlsx or csv)
 */
export async function exportCpl(options: CplOptions = {}): Promise<File | undefined> {
  const unitMap = {
    'mm': 1,  // ESYS_Unit.MILLIMETER
    'mil': 3,  // ESYS_Unit.MIL
  };
  
  const file = await eda.pcb_ManufactureData.getPickAndPlaceFile(
    options.fileName,
    options.fileType ?? 'csv',
    options.unit ? unitMap[options.unit] : unitMap['mm']
  );
  
  return file;
}

/**
 * Export CPL and save to file system
 */
export async function exportCplToFile(
  outputPath: string,
  options: CplOptions = {}
): Promise<boolean> {
  const file = await exportCpl(options);
  if (!file) return false;
  
  const ext = options.fileType ?? 'csv';
  const fileName = options.fileName ?? `cpl.${ext}`;
  return await eda.sys_FileSystem.saveFileToFileSystem(
    outputPath,
    file,
    fileName,
    true
  );
}

// ============================================================================
// 3D MODEL EXPORT
// ============================================================================

/**
 * Export 3D model file
 * 
 * @param options - 3D model export options
 * @returns 3D model file (STEP or OBJ)
 */
export async function export3DModel(options: Model3DOptions = {}): Promise<File | undefined> {
  const file = await eda.pcb_ManufactureData.get3DFile(
    options.fileName,
    options.fileType ?? 'step',
    options.elements,
    options.modelMode ?? 'Outfit',
    options.autoGenerateModels ?? true
  );
  
  return file;
}

/**
 * Export 3D shell (board outline only)
 */
export async function export3DShell(options: Shell3DOptions = {}): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.get3DShellFile(
    options.fileName,
    options.fileType ?? 'step'
  );
}

// ============================================================================
// OTHER EXPORTS
// ============================================================================

/**
 * Export DXF file
 */
export async function exportDxf(options: DxfOptions = {}): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getDxfFile(
    options.fileName,
    options.layers,
    options.objects
  );
}

/**
 * Export PDF documentation
 */
export async function exportPdf(options: PdfOptions = {}): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getPdfFile(options.fileName);
}

/**
 * Export netlist file
 */
export async function exportNetlist(options: NetlistOptions = {}): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getNetlistFile(
    options.fileName,
    options.netlistType
  );
}

/**
 * Export DSN file for auto-routing
 */
export async function exportDsn(fileName?: string): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getDsnFile(fileName);
}

/**
 * Export ODB++ file
 */
export async function exportOdbPlusPlus(fileName?: string): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getOpenDatabaseDoublePlusFile(fileName);
}

/**
 * Export IPC-D-356A test file
 */
export async function exportIpcD356A(fileName?: string): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getIpcD356AFile(fileName);
}

/**
 * Export flying probe test file
 */
export async function exportFlyingProbeTest(fileName?: string): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getFlyingProbeTestFile(fileName);
}

/**
 * Export test point report
 */
export async function exportTestPointReport(
  fileName?: string,
  fileType: 'xlsx' | 'csv' = 'csv'
): Promise<File | undefined> {
  return await eda.pcb_ManufactureData.getTestPointFile(fileName, fileType);
}

// ============================================================================
// JLCPCB-SPECIFIC EXPORTS
// ============================================================================

/**
 * Export complete JLCPCB manufacturing package
 * 
 * Exports Gerber, BOM, and CPL files with JLCPCB-compatible settings
 * 
 * @param projectName - Name for output files
 * @param outputPath - Directory to save files (optional, prompts if not provided)
 * @returns Success status and file paths
 */
export async function exportJlcpcbPackage(
  projectName: string,
  outputPath?: string
): Promise<{
  success: boolean;
  files: { gerber?: string; bom?: string; cpl?: string };
  messages: string[];
}> {
  const messages: string[] = [];
  const files: { gerber?: string; bom?: string; cpl?: string } = {};
  
  try {
    // Export Gerber with JLCPCB settings
    const gerberFile = await exportGerber({
      fileName: `${projectName}_Gerber`,
      ...JLCPCB_PRESET.gerber,
    });
    
    if (gerberFile) {
      if (outputPath) {
        await eda.sys_FileSystem.saveFileToFileSystem(
          outputPath,
          gerberFile,
          `${projectName}_Gerber.zip`,
          true
        );
        files.gerber = `${outputPath}/${projectName}_Gerber.zip`;
      } else {
        await eda.sys_FileSystem.saveFile(gerberFile, `${projectName}_Gerber.zip`);
      }
      messages.push('Gerber files exported successfully');
    } else {
      messages.push('ERROR: Failed to generate Gerber files');
    }
    
    // Export BOM with JLCPCB format
    const bomFile = await exportBom({
      fileName: `${projectName}_BOM`,
      ...JLCPCB_PRESET.bom,
    });
    
    if (bomFile) {
      if (outputPath) {
        await eda.sys_FileSystem.saveFileToFileSystem(
          outputPath,
          bomFile,
          `${projectName}_BOM.csv`,
          true
        );
        files.bom = `${outputPath}/${projectName}_BOM.csv`;
      } else {
        await eda.sys_FileSystem.saveFile(bomFile, `${projectName}_BOM.csv`);
      }
      messages.push('BOM file exported successfully');
    } else {
      messages.push('ERROR: Failed to generate BOM file');
    }
    
    // Export CPL with JLCPCB format
    const cplFile = await exportCpl({
      fileName: `${projectName}_CPL`,
      ...JLCPCB_PRESET.cpl,
    });
    
    if (cplFile) {
      if (outputPath) {
        await eda.sys_FileSystem.saveFileToFileSystem(
          outputPath,
          cplFile,
          `${projectName}_CPL.csv`,
          true
        );
        files.cpl = `${outputPath}/${projectName}_CPL.csv`;
      } else {
        await eda.sys_FileSystem.saveFile(cplFile, `${projectName}_CPL.csv`);
      }
      messages.push('CPL file exported successfully');
    } else {
      messages.push('ERROR: Failed to generate CPL file');
    }
    
    const success = !!(files.gerber && files.bom && files.cpl);
    
    if (success) {
      eda.sys_Dialog.showInformationMessage(
        `JLCPCB package exported successfully!\n\n` +
        `Files:\n` +
        `- ${projectName}_Gerber.zip (PCB fabrication)\n` +
        `- ${projectName}_BOM.csv (Bill of Materials)\n` +
        `- ${projectName}_CPL.csv (Pick and Place)\n\n` +
        `Upload these files to jlcpcb.com`,
        'Export Complete'
      );
    }
    
    return { success, files, messages };
    
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    messages.push(`ERROR: ${errorMsg}`);
    return { success: false, files, messages };
  }
}

/**
 * Quick export for JLCPCB with dialog prompts
 */
export async function quickExportJlcpcb(): Promise<void> {
  // This will use dialogs to get project name and save location
  const projectName = 'project';  // TODO: Get from current project
  await exportJlcpcbPackage(projectName);
}
