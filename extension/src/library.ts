/**
 * Library operations for Electronics Agent Kit
 * 
 * Provides functions for searching and managing component libraries
 */

// ============================================================================
// DEVICE SEARCH
// ============================================================================

/**
 * Search for devices in the LCSC component library
 * @param keyword - Search term (e.g., 'ESP32', '10k 0402', 'USB-C')
 * @param limit - Maximum number of results (default 20)
 * @returns Array of matching devices
 */
export async function search(
  keyword: string,
  limit: number = 20
): Promise<any[]> {
  try {
    const results = await eda.lib_Device.search(
      keyword,
      undefined,  // libraryUuid - search all libraries
      undefined,  // classification
      limit,      // pageSize
      0           // pageIndex
    );
    
    return results || [];
  } catch (error) {
    eda.sys_Log.error(`Error searching for "${keyword}": ${error}`);
    return [];
  }
}

/**
 * Search for devices with detailed logging
 * @param keyword - Search term
 * @param limit - Maximum results
 * @returns Array of devices with info logged
 */
export async function searchAndLog(
  keyword: string,
  limit: number = 10
): Promise<any[]> {
  const results = await search(keyword, limit);
  
  eda.sys_Log.info(`Found ${results.length} results for "${keyword}":`);
  
  for (const device of results) {
    eda.sys_Log.info(
      `  ${device.name || 'Unknown'} | ` +
      `LCSC: ${device.supplierId || 'N/A'} | ` +
      `Pkg: ${device.package || 'N/A'}`
    );
  }
  
  return results;
}

/**
 * Get device information by library UUID and device UUID
 * @param libraryUuid - Library UUID
 * @param deviceUuid - Device UUID
 * @returns Device info or undefined
 */
export async function getDeviceInfo(
  libraryUuid: string,
  deviceUuid: string
): Promise<any> {
  try {
    return await eda.lib_Device.getDeviceInfo(libraryUuid, deviceUuid);
  } catch (error) {
    eda.sys_Log.error(`Error getting device info: ${error}`);
    return undefined;
  }
}

/**
 * Find a device by LCSC part number
 * @param lcscPart - LCSC part number (e.g., 'C25804')
 * @returns Device info or undefined
 */
export async function findByLCSC(lcscPart: string): Promise<any> {
  const results = await search(lcscPart, 5);
  
  // Find exact match by supplierId
  const exact = results.find(d => d.supplierId === lcscPart);
  if (exact) {
    return exact;
  }
  
  // Return first result if no exact match
  return results.length > 0 ? results[0] : undefined;
}

// ============================================================================
// SYMBOL SEARCH
// ============================================================================

/**
 * Search for schematic symbols
 * @param keyword - Search term
 * @returns Array of matching symbols
 */
export async function searchSymbols(keyword: string): Promise<any[]> {
  try {
    return await eda.lib_Symbol.search(keyword);
  } catch (error) {
    eda.sys_Log.error(`Error searching symbols: ${error}`);
    return [];
  }
}

/**
 * Get symbol information
 * @param libraryUuid - Library UUID
 * @param symbolUuid - Symbol UUID
 * @returns Symbol info or undefined
 */
export async function getSymbolInfo(
  libraryUuid: string,
  symbolUuid: string
): Promise<any> {
  try {
    return await eda.lib_Symbol.getSymbolInfo(libraryUuid, symbolUuid);
  } catch (error) {
    eda.sys_Log.error(`Error getting symbol info: ${error}`);
    return undefined;
  }
}

// ============================================================================
// FOOTPRINT SEARCH
// ============================================================================

/**
 * Search for PCB footprints
 * @param keyword - Search term
 * @returns Array of matching footprints
 */
export async function searchFootprints(keyword: string): Promise<any[]> {
  try {
    return await eda.lib_Footprint.search(keyword);
  } catch (error) {
    eda.sys_Log.error(`Error searching footprints: ${error}`);
    return [];
  }
}

/**
 * Get footprint information
 * @param libraryUuid - Library UUID
 * @param footprintUuid - Footprint UUID
 * @returns Footprint info or undefined
 */
export async function getFootprintInfo(
  libraryUuid: string,
  footprintUuid: string
): Promise<any> {
  try {
    return await eda.lib_Footprint.getFootprintInfo(libraryUuid, footprintUuid);
  } catch (error) {
    eda.sys_Log.error(`Error getting footprint info: ${error}`);
    return undefined;
  }
}

// ============================================================================
// COMMON COMPONENTS - Quick access to frequently used parts
// ============================================================================

/**
 * Common LCSC part numbers for basic components
 */
export const CommonParts = {
  // Resistors (0402, 1%)
  R_10K_0402: 'C25804',
  R_1K_0402: 'C11702',
  R_4K7_0402: 'C25905',
  R_100R_0402: 'C25076',
  R_100K_0402: 'C25741',
  
  // Resistors (0603, 1%)
  R_10K_0603: 'C25804',
  R_1K_0603: 'C21190',
  
  // Capacitors (0402)
  C_100NF_0402: 'C1525',
  C_10NF_0402: 'C15195',
  C_1UF_0402: 'C52923',
  
  // Capacitors (0805)
  C_10UF_0805: 'C15849',
  C_22UF_0805: 'C45783',
  
  // LDO Regulators
  LDO_AMS1117_3V3: 'C126438',
  LDO_AP2112K_3V3: 'C181028',
  
  // MCUs
  MCU_ESP32_S3_WROOM: 'C2913202',
  MCU_ESP32_C3_MINI: 'C3013922',
  
  // LEDs
  LED_RED_0603: 'C2286',
  LED_GREEN_0603: 'C72043',
  LED_BLUE_0603: 'C72041',
  
  // Transistors
  NMOS_2N7002: 'C8545',
  NPN_S8050: 'C2146',
  PNP_S8550: 'C2145',
  
  // Diodes
  DIODE_1N4148: 'C14516',
  SCHOTTKY_SS14: 'C2480',
} as const;

/**
 * Get device info for a common part
 * @param partKey - Key from CommonParts (e.g., 'R_10K_0402')
 * @returns Device info or undefined
 */
export async function getCommonPart(
  partKey: keyof typeof CommonParts
): Promise<any> {
  const lcsc = CommonParts[partKey];
  return findByLCSC(lcsc);
}

// ============================================================================
// EXPORT MODULE
// ============================================================================

export const library = {
  // Device search
  search,
  searchAndLog,
  getDeviceInfo,
  findByLCSC,
  
  // Symbol search
  searchSymbols,
  getSymbolInfo,
  
  // Footprint search
  searchFootprints,
  getFootprintInfo,
  
  // Common parts
  CommonParts,
  getCommonPart,
};
