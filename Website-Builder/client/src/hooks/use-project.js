import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { loadFormattedData, getFormattedProjectData, saveFormattedData } from "@/utils/data-converter.js";

// === ZUSTAND STORE FOR LOCAL STATE ===
// We use Zustand to handle the "active" state (selection, current page)
// that doesn't necessarily need to be persisted to DB immediately on every click.

export const useEditorStore = create((set) => ({
  activePageId: null,
  selectedNodeId: null,
  isDragging: false,
  setActivePage: (id) => set({ activePageId: id, selectedNodeId: null }),
  setSelectedNode: (id) => set({ selectedNodeId: id }),
  setIsDragging: (isDragging) => set({ isDragging }),
}));

async function loadProjectData() {
  try {
    // Check if there's saved data in localStorage first
    const savedData = localStorage.getItem("project-data");
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.warn("Failed to parse saved data, converting fresh");
      }
    }
    
    // Load and convert from dummy-data.js
    const convertedData = await loadFormattedData();
    return convertedData;
  } catch (error) {
    console.error("Error loading project data:", error);
    // Return default empty structure if file fails to load
    return {
      pages: [],
      components: [],
      assets: [],
      files: []
    };
  }
}

// Save project data to localStorage
function saveProjectData(data) {
  saveFormattedData(data);
}

// === API HOOKS ===

export function useProject() {
  const setActivePage = useEditorStore((state) => state.setActivePage);
  const activePageId = useEditorStore((state) => state.activePageId);

  return useQuery({
    queryKey: ["project-data"],
    queryFn: async () => {
      const data = await loadProjectData();
      
      // Initialize active page if none selected
      if (!activePageId && data.pages.length > 0) {
        setActivePage(data.pages[0].id);
      }
      
      return data;
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates) => {
      // Get current data
      const currentData = queryClient.getQueryData(["project-data"]) || await loadProjectData();
      
      // Merge updates with current data
      const updatedData = {
        ...currentData,
        ...updates,
        // Deep merge pages if provided
        pages: updates.pages || currentData.pages,
        components: updates.components || currentData.components,
        assets: updates.assets || currentData.assets,
        files: updates.files || currentData.files,
      };
      
      // Save to localStorage
      saveProjectData(updatedData);
      
      return updatedData;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["project-data"], data);
    },
  });
}

export function useResetProject() {
  const queryClient = useQueryClient();
  const setActivePage = useEditorStore((state) => state.setActivePage);

  return useMutation({
    mutationFn: async () => {
      // Load original data from dummy-data.js (converted)
      const originalData = await getFormattedProjectData();
      
      // Clear localStorage and use original data
      localStorage.removeItem("project-data");
      
      return originalData;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["project-data"], data);
      if (data.pages.length > 0) {
        setActivePage(data.pages[0].id);
      }
    },
  });
}
