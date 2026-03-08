import { nanoid } from 'nanoid';

// Cache for raw data
let rawDataCache = null;

// Load raw data from dummy-data.json (in public folder)
async function loadRawData() {
  if (rawDataCache) {
    return rawDataCache;
  }
  
  try {
    // Fetch the JSON file from public folder
    const response = await fetch('/dummy-data.json');
    console.log(response);
    if (!response.ok) {
      throw new Error(`Failed to fetch dummy-data.json: ${response.status}`);
    }
    rawDataCache = await response.json();
    return rawDataCache;
  } catch (error) {
    console.error('Error loading dummy-data.json:', error);
    return {};
  }
}

/**
 * Convert dummy-data.js format to frontend expected format
 * Preserves all data while transforming structure
 */

// Convert assets from dummy-data format to frontend format
function convertAssets(rawAssets) {
  if (!Array.isArray(rawAssets)) return [];
  
  return rawAssets.map((asset, index) => {
    const id = `asset-${index}-${nanoid(6)}`;
    const filename = asset.filename || asset.path?.split('/').pop() || 'unknown';
    const extension = filename.split('.').pop()?.toLowerCase() || '';
    
    // Determine asset type based on extension
    let type = 'image';
    if (['svg', 'ico', 'png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extension)) {
      type = 'image';
    } else if (['svg', 'ico'].includes(extension)) {
      type = 'icon';
    } else if (['woff', 'woff2', 'ttf', 'otf'].includes(extension)) {
      type = 'font';
    }
    
    // Count references as usedCount
    const usedCount = asset.references?.length || 0;
    
    // Create URL from path (assuming public folder structure)
    const url = asset.path?.startsWith('website/public/') 
      ? asset.path.replace('website/public/', '/')
      : asset.path || '';
    
    return {
      id,
      name: filename,
      type,
      url: url || `/images/${filename}`,
      path: asset.path || `src/assets/${filename}`,
      usedCount,
      // Preserve original data
      original: {
        folderContext: asset.folderContext,
        inferredPurpose: asset.inferredPurpose,
        references: asset.references,
        altText: asset.altText
      }
    };
  });
}

// Convert components from dummy-data format to frontend format
function convertComponents(rawComponents, rawPages = []) {
  const componentsMap = new Map();
  
  // Extract components from pages
  if (Array.isArray(rawPages)) {
    rawPages.forEach((page) => {
      const componentsUsed = page.componentsUsed || page.components || [];
      if (Array.isArray(componentsUsed)) {
        componentsUsed.forEach((comp) => {
          const compName = comp.componentName || comp.name;
          if (compName && !componentsMap.has(compName)) {
            const id = `c-${compName.toLowerCase().replace(/\s+/g, '-')}`;
            componentsMap.set(compName, {
              id,
              name: compName,
              source: comp.importPath || comp.path || `src/components/${compName}/${compName}.jsx`,
              props: convertProps(comp.propsPassed || {}),
              previewImage: null,
              // Preserve original data
              original: {
                isDynamic: comp.isDynamic,
                usageContext: comp.usageContext,
                nestedComponents: comp.nestedComponents
              }
            });
          }
        });
      }
    });
  }
  
  // Extract from components array if exists
  if (Array.isArray(rawComponents)) {
    rawComponents.forEach((comp) => {
      const compName = comp.componentName || comp.name || comp.filePath?.split('/').pop()?.replace('.jsx', '').replace('.js', '');
      if (compName && !componentsMap.has(compName)) {
        const id = `c-${compName.toLowerCase().replace(/\s+/g, '-')}`;
        componentsMap.set(compName, {
          id,
          name: compName,
          source: comp.path || comp.filePath || `src/components/${compName}/${compName}.jsx`,
          props: convertProps(comp.propsPassed || {}),
          previewImage: null,
          original: comp
        });
      }
    });
  }
  
  return Array.from(componentsMap.values());
}

// Convert props object to frontend format
function convertProps(propsObj) {
  if (!propsObj || typeof propsObj !== 'object') return [];
  
  const props = [];
  
  Object.entries(propsObj).forEach(([name, value]) => {
    let type = 'string';
    let propValue = value;
    let options = null;
    
    if (typeof value === 'object' && value !== null) {
      // Handle complex prop structures
      if (value.type) {
        type = value.type;
        propValue = value.example || value.value || value.default || '';
        if (value.options) {
          options = Array.isArray(value.options) ? value.options : [];
        }
      } else if (Array.isArray(value)) {
        type = 'array';
        propValue = JSON.stringify(value);
      } else {
        type = 'object';
        propValue = JSON.stringify(value);
      }
    } else if (typeof value === 'boolean') {
      type = 'boolean';
      propValue = value;
    } else if (typeof value === 'number') {
      type = 'number';
      propValue = value;
    } else {
      type = 'string';
      propValue = String(value);
    }
    
    props.push({
      name,
      type,
      value: propValue,
      ...(options && { options })
    });
  });
  
  return props;
}

// Convert pages from dummy-data format to frontend format
function convertPages(rawPages) {
  if (!Array.isArray(rawPages)) return [];
  
  return rawPages.map((page, index) => {
    const pageId = `page-${index}-${nanoid(6)}`;
    const pagePath = page.filePath || page.path || '';
    
    // Extract route from filePath or use route field
    let route = page.route || '/';
    if (pagePath.includes('pages/')) {
      route = '/' + pagePath.split('pages/')[1].replace(/\/index\.js$/, '').replace(/\.js$/, '').replace(/\\/g, '/');
    }
    if (route.endsWith('/index')) {
      route = route.replace('/index', '');
    }
    if (!route || route === '/') {
      route = index === 0 ? '/' : `/page-${index + 1}`;
    }
    
    // Count components
    const componentsUsed = page.componentsUsed || page.components || [];
    const componentCount = Array.isArray(componentsUsed) ? componentsUsed.length : 0;
    
    // Convert page structure to nodes
    const nodes = convertPageToNodes(page, pageId);
    
    // Extract page name from route or filePath
    const routeParts = route.split('/').filter(p => p);
    const pageName = page.pageName || page.name || (routeParts.length > 0 ? routeParts[routeParts.length - 1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : `Page ${index + 1}`);
    
    return {
      id: pageId,
      name: pageName,
      route: route || '/',
      componentCount,
      nodes,
      // Preserve original data
      original: {
        path: pagePath,
        filePath: page.filePath,
        route: page.route,
        componentsUsed: componentsUsed,
        metaInfo: page.metaInfo,
        stylesImported: page.stylesImported
      }
    };
  });
}

// Convert a page structure to nodes tree
function convertPageToNodes(page, pageId) {
  const componentsUsed = page.componentsUsed || page.components || [];
  
  if (!Array.isArray(componentsUsed) || componentsUsed.length === 0) {
    // Return a default root node if no components
    return [{
      id: `root-${pageId}`,
      type: 'element',
      name: 'div',
      props: { className: 'min-h-screen bg-background' },
      children: []
    }];
  }
  
  // Create root node
  const rootNode = {
    id: `root-${pageId}`,
    type: 'element',
    name: 'div',
    props: { className: 'min-h-screen bg-background' },
    children: []
  };
  
  // Convert components to children
  componentsUsed.forEach((comp, index) => {
    const compName = comp.componentName || comp.name || 'Component';
    const nodeId = `comp-${pageId}-${index}`;
    
    // Convert props to simple format
    const props = {};
    if (comp.propsPassed) {
      Object.entries(comp.propsPassed).forEach(([key, value]) => {
        if (typeof value === 'object' && value !== null && value.value !== undefined) {
          props[key] = value.value !== undefined ? value.value : (value.example || '');
        } else if (typeof value === 'object' && value !== null && value.example !== undefined) {
          props[key] = value.example;
        } else {
          props[key] = value;
        }
      });
    }
    
    rootNode.children.push({
      id: nodeId,
      type: 'component',
      name: compName,
      props: props,
      children: [],
      // Preserve original component data
      original: {
        importPath: comp.importPath,
        isDynamic: comp.isDynamic,
        usageContext: comp.usageContext,
        propsPassed: comp.propsPassed
      }
    });
  });
  
  return [rootNode];
}

// Convert files (utilities, hooks, etc.) to frontend format
function convertFiles(rawData) {
  const files = [];
  let fileIndex = 0;
  
  // Convert utilities
  if (rawData.utilities && Array.isArray(rawData.utilities)) {
    rawData.utilities.forEach((util) => {
      files.push({
        id: `f-util-${fileIndex++}`,
        name: util.filePath?.split('/').pop() || 'utility.js',
        path: util.filePath || `src/utilities/utility-${fileIndex}.js`,
        content: `// ${util.filePath}\n// Exported functions: ${util.exportedFunctions?.join(', ') || 'none'}\n// Usage locations: ${util.usageLocations?.length || 0}`,
        original: util
      });
    });
  }
  
  // Convert hooks
  if (rawData.hooks && Array.isArray(rawData.hooks)) {
    rawData.hooks.forEach((hook) => {
      files.push({
        id: `f-hook-${fileIndex++}`,
        name: hook.path?.split('/').pop() || `${hook.name || 'hook'}.js`,
        path: hook.path || `src/hooks/${hook.name || 'hook'}.js`,
        content: `// Hook: ${hook.name}\n// Purpose: ${hook.purpose || 'N/A'}\n// Dependencies: ${hook.dependencies?.join(', ') || 'none'}`,
        original: hook
      });
    });
  }
  
  return files;
}

/**
 * Main conversion function
 * Converts dummy-data.js format to frontend expected format
 */
export function convertDummyDataToFrontendFormat(rawData) {
  try {
    const converted = {
      pages: [],
      components: [],
      assets: [],
      files: []
    };
    
    // Convert assets
    if (rawData.assets) {
      converted.assets = convertAssets(rawData.assets);
    }
    
    // Convert pages
    if (rawData.pages) {
      converted.pages = convertPages(rawData.pages);
    }
    
    // Convert components (extract from pages and components array)
    converted.components = convertComponents(rawData.components || [], rawData.pages || []);
    
    // Convert files
    converted.files = convertFiles(rawData);
    
    return converted;
  } catch (error) {
    console.error('Error converting dummy data:', error);
    // Return empty structure on error
    return {
      pages: [],
      components: [],
      assets: [],
      files: []
    };
  }
}

/**
 * Get converted data ready for frontend use
 */
export async function getFormattedProjectData() {
  if (!rawDataCache) {
    rawDataCache = await loadRawData();
  }
  return convertDummyDataToFrontendFormat(rawDataCache);
}

/**
 * Save formatted data to localStorage
 */
export function saveFormattedData(data) {
  try {
    localStorage.setItem('project-data', JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving formatted data:', error);
    return false;
  }
}

/**
 * Load formatted data (from localStorage or convert fresh)
 */
export async function loadFormattedData() {
  try {
    // Check localStorage first
    const saved = localStorage.getItem('project-data');
    if (saved) {
      return JSON.parse(saved);
    }
    
    // Convert from dummy-data.js
    return await getFormattedProjectData();
  } catch (error) {
    console.error('Error loading formatted data:', error);
    return await getFormattedProjectData();
  }
}
