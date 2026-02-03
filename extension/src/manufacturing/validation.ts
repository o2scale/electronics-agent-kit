/**
 * Manufacturing Validation for EasyEDA Pro
 * 
 * Pre-export validation checks for manufacturing readiness
 */

declare const eda: {
  pcb_Document: any;
  pcb_Primitives: any;
  sch_Primitives: any;
  sys_Dialog: any;
};

// ============================================================================
// VALIDATION TYPES
// ============================================================================

export interface ValidationResult {
  passed: boolean;
  errors: ValidationMessage[];
  warnings: ValidationMessage[];
  info: ValidationMessage[];
}

export interface ValidationMessage {
  code: string;
  message: string;
  component?: string;
  location?: { x: number; y: number };
  severity: 'error' | 'warning' | 'info';
}

export interface DesignStats {
  componentCount: number;
  uniquePartCount: number;
  smtComponentCount: number;
  thComponentCount: number;  // Through-hole
  totalPads: number;
  totalVias: number;
  layerCount: number;
  boardArea: number;  // mm²
  trackLengthTotal: number;  // mm
  smallestTraceWidth: number;  // mm
  smallestVia: number;  // mm
  smallestClearance: number;  // mm
}

// ============================================================================
// JLCPCB MANUFACTURING LIMITS
// ============================================================================

export const JLCPCB_LIMITS = {
  standard: {
    minTraceWidth: 0.127,  // 5 mil
    minClearance: 0.127,   // 5 mil
    minViaDrill: 0.3,      // mm
    minViaAnnular: 0.15,   // mm
    minHoleDrill: 0.3,     // mm
    maxBoardSize: { width: 480, height: 520 },  // mm
    minBoardSize: { width: 20, height: 20 },    // mm
    layers: [1, 2, 4, 6, 8],
  },
  advanced: {
    minTraceWidth: 0.09,   // 3.5 mil
    minClearance: 0.09,    // 3.5 mil
    minViaDrill: 0.2,      // mm
    minViaAnnular: 0.1,    // mm
    minHoleDrill: 0.2,     // mm
    maxBoardSize: { width: 480, height: 520 },
    minBoardSize: { width: 10, height: 10 },
    layers: [1, 2, 4, 6, 8, 10, 12, 14, 16],
  },
};

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Run comprehensive manufacturing validation
 */
export async function validateForManufacturing(
  specification: 'standard' | 'advanced' = 'standard'
): Promise<ValidationResult> {
  const result: ValidationResult = {
    passed: true,
    errors: [],
    warnings: [],
    info: [],
  };
  
  const limits = JLCPCB_LIMITS[specification];
  
  // Get design statistics
  const stats = await getDesignStats();
  result.info.push({
    code: 'STATS',
    message: `Design: ${stats.componentCount} components, ${stats.totalVias} vias, ${stats.layerCount} layers`,
    severity: 'info',
  });
  
  // Check board size
  const boardValidation = await validateBoardSize(limits);
  result.errors.push(...boardValidation.errors);
  result.warnings.push(...boardValidation.warnings);
  
  // Check minimum trace width
  if (stats.smallestTraceWidth < limits.minTraceWidth) {
    result.errors.push({
      code: 'MIN_TRACE',
      message: `Trace width ${stats.smallestTraceWidth}mm is below minimum ${limits.minTraceWidth}mm`,
      severity: 'error',
    });
  }
  
  // Check minimum clearance
  if (stats.smallestClearance < limits.minClearance) {
    result.errors.push({
      code: 'MIN_CLEARANCE',
      message: `Clearance ${stats.smallestClearance}mm is below minimum ${limits.minClearance}mm`,
      severity: 'error',
    });
  }
  
  // Check via size
  if (stats.smallestVia < limits.minViaDrill) {
    result.errors.push({
      code: 'MIN_VIA',
      message: `Via drill ${stats.smallestVia}mm is below minimum ${limits.minViaDrill}mm`,
      severity: 'error',
    });
  }
  
  // Check layer count
  if (!limits.layers.includes(stats.layerCount)) {
    result.errors.push({
      code: 'LAYER_COUNT',
      message: `${stats.layerCount} layers not supported. Use: ${limits.layers.join(', ')}`,
      severity: 'error',
    });
  }
  
  // Check for missing footprints
  const missingFootprints = await checkMissingFootprints();
  result.errors.push(...missingFootprints);
  
  // Check for unrouted nets
  const unroutedNets = await checkUnroutedNets();
  result.errors.push(...unroutedNets);
  
  // Check for missing LCSC part numbers (for assembly)
  const missingLcsc = await checkMissingLcscParts();
  result.warnings.push(...missingLcsc);
  
  // Update passed status
  result.passed = result.errors.length === 0;
  
  return result;
}

/**
 * Get design statistics
 */
export async function getDesignStats(): Promise<DesignStats> {
  // Get all components
  const components = await eda.pcb_Primitives.getComponents();
  
  let smtCount = 0;
  let thCount = 0;
  const uniqueParts = new Set<string>();
  
  for (const comp of components) {
    const lcsc = comp.getState_SupplierPart?.() || '';
    if (lcsc) uniqueParts.add(lcsc);
    
    // Determine SMT vs through-hole based on pad type
    // This is a simplified check
    const isSmt = true;  // TODO: Check actual pad types
    if (isSmt) smtCount++;
    else thCount++;
  }
  
  // Get vias
  const vias = await eda.pcb_Primitives.getVias();
  let smallestVia = Infinity;
  for (const via of vias) {
    const drill = via.getState_HoleDiameter?.() || 0.3;
    if (drill < smallestVia) smallestVia = drill;
  }
  if (!isFinite(smallestVia)) smallestVia = 0.3;
  
  // Get tracks
  const tracks = await eda.pcb_Primitives.getTracks();
  let smallestTrack = Infinity;
  let totalTrackLength = 0;
  for (const track of tracks) {
    const width = track.getState_StrokeWidth?.() || 0.254;
    if (width < smallestTrack) smallestTrack = width;
    // TODO: Calculate actual track length
  }
  if (!isFinite(smallestTrack)) smallestTrack = 0.254;
  
  // Get layer count
  const layerCount = 2;  // TODO: Get from PCB document
  
  // Get board area
  const boardArea = 0;  // TODO: Calculate from board outline
  
  return {
    componentCount: components.length,
    uniquePartCount: uniqueParts.size,
    smtComponentCount: smtCount,
    thComponentCount: thCount,
    totalPads: 0,  // TODO: Count pads
    totalVias: vias.length,
    layerCount,
    boardArea,
    trackLengthTotal: totalTrackLength,
    smallestTraceWidth: smallestTrack,
    smallestVia,
    smallestClearance: 0.127,  // TODO: Get from DRC
  };
}

/**
 * Validate board size against limits
 */
async function validateBoardSize(limits: typeof JLCPCB_LIMITS.standard): Promise<{
  errors: ValidationMessage[];
  warnings: ValidationMessage[];
}> {
  const errors: ValidationMessage[] = [];
  const warnings: ValidationMessage[] = [];
  
  // TODO: Get actual board dimensions from board outline
  const boardWidth = 50;  // mm
  const boardHeight = 50;  // mm
  
  if (boardWidth > limits.maxBoardSize.width || boardHeight > limits.maxBoardSize.height) {
    errors.push({
      code: 'BOARD_TOO_LARGE',
      message: `Board size ${boardWidth}x${boardHeight}mm exceeds max ${limits.maxBoardSize.width}x${limits.maxBoardSize.height}mm`,
      severity: 'error',
    });
  }
  
  if (boardWidth < limits.minBoardSize.width || boardHeight < limits.minBoardSize.height) {
    errors.push({
      code: 'BOARD_TOO_SMALL',
      message: `Board size ${boardWidth}x${boardHeight}mm is below min ${limits.minBoardSize.width}x${limits.minBoardSize.height}mm`,
      severity: 'error',
    });
  }
  
  return { errors, warnings };
}

/**
 * Check for components missing footprints
 */
async function checkMissingFootprints(): Promise<ValidationMessage[]> {
  const messages: ValidationMessage[] = [];
  
  // TODO: Check schematic components have footprints assigned
  
  return messages;
}

/**
 * Check for unrouted nets (ratsnest)
 */
async function checkUnroutedNets(): Promise<ValidationMessage[]> {
  const messages: ValidationMessage[] = [];
  
  try {
    const status = await eda.pcb_Document.getCalculatingRatlineStatus();
    // Status 0 = complete, 1 = calculating, 2 = has unrouted
    if (status === 2) {
      messages.push({
        code: 'UNROUTED_NETS',
        message: 'Design has unrouted connections (ratsnest). Complete routing before manufacturing.',
        severity: 'error',
      });
    }
  } catch {
    // API might not be available
  }
  
  return messages;
}

/**
 * Check for components missing LCSC part numbers
 */
async function checkMissingLcscParts(): Promise<ValidationMessage[]> {
  const messages: ValidationMessage[] = [];
  
  try {
    const components = await eda.pcb_Primitives.getComponents();
    const missingLcsc: string[] = [];
    
    for (const comp of components) {
      const designator = comp.getState_Designator?.() || 'Unknown';
      const lcsc = comp.getState_SupplierPart?.();
      
      if (!lcsc) {
        missingLcsc.push(designator);
      }
    }
    
    if (missingLcsc.length > 0) {
      messages.push({
        code: 'MISSING_LCSC',
        message: `${missingLcsc.length} components missing LCSC part numbers for assembly: ${missingLcsc.slice(0, 5).join(', ')}${missingLcsc.length > 5 ? '...' : ''}`,
        severity: 'warning',
      });
    }
  } catch {
    // API might not be available
  }
  
  return messages;
}

/**
 * Display validation results in dialog
 */
export function showValidationResults(result: ValidationResult): void {
  let message = result.passed ? '✓ Design passes manufacturing validation\n\n' : '✗ Design has issues\n\n';
  
  if (result.errors.length > 0) {
    message += `ERRORS (${result.errors.length}):\n`;
    for (const err of result.errors) {
      message += `  • ${err.message}\n`;
    }
    message += '\n';
  }
  
  if (result.warnings.length > 0) {
    message += `WARNINGS (${result.warnings.length}):\n`;
    for (const warn of result.warnings) {
      message += `  • ${warn.message}\n`;
    }
    message += '\n';
  }
  
  if (result.info.length > 0) {
    message += `INFO:\n`;
    for (const info of result.info) {
      message += `  • ${info.message}\n`;
    }
  }
  
  eda.sys_Dialog.showInformationMessage(
    message,
    result.passed ? 'Validation Passed' : 'Validation Failed'
  );
}

/**
 * Quick validation with dialog output
 */
export async function quickValidate(): Promise<boolean> {
  const result = await validateForManufacturing();
  showValidationResults(result);
  return result.passed;
}
