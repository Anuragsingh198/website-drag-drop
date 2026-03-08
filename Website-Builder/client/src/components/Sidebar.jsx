import { useState } from "react";
import { cn } from "@/lib/utils.js";
import { Layers, Box, FolderOpen, Settings } from "lucide-react";
import { useDraggable } from "@dnd-kit/core";
import { COMPONENT_MAP } from "@/lib/component-map.jsx";
import { useProject, useEditorStore } from "@/hooks/use-project.js";
import { motion, AnimatePresence } from "framer-motion";

export function Sidebar() {
  const [activeTab, setActiveTab] = useState("components");
  const { data: project } = useProject();
  const { activePageId, setActivePage } = useEditorStore();

  return (
    <div className="w-[300px] bg-card border-r border-border flex flex-col h-full select-none z-10">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center px-4 font-bold text-lg bg-card/50 backdrop-blur-sm sticky top-0">
        <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
          VisualBuilder
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-muted/30">
        <TabButton 
          active={activeTab === "pages"} 
          onClick={() => setActiveTab("pages")} 
          icon={Layers} 
          label="Pages" 
        />
        <TabButton 
          active={activeTab === "components"} 
          onClick={() => setActiveTab("components")} 
          icon={Box} 
          label="Components" 
        />
        <TabButton 
          active={activeTab === "assets"} 
          onClick={() => setActiveTab("assets")} 
          icon={FolderOpen} 
          label="Assets" 
        />
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === "components" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              key="components"
              className="space-y-6"
            >
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Layout</h3>
                <div className="grid grid-cols-2 gap-3">
                  <DraggableComponent type="container" />
                  <DraggableComponent type="hero" />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Elements</h3>
                <div className="grid grid-cols-2 gap-3">
                  <DraggableComponent type="text" />
                  <DraggableComponent type="image" />
                  <DraggableComponent type="button" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "pages" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              key="pages"
              className="space-y-2"
            >
              {project?.pages.map((page) => (
                <div 
                  key={page.id}
                  onClick={() => setActivePage(page.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-all",
                    activePageId === page.id 
                      ? "bg-primary/10 border-primary/50 text-primary" 
                      : "bg-background border-border hover:border-primary/30 hover:bg-muted/50"
                  )}
                >
                  <div className="w-8 h-8 rounded bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-xs font-mono">
                    /
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{page.name}</div>
                    <div className="text-xs text-muted-foreground">{page.route}</div>
                  </div>
                  {activePageId === page.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                </div>
              ))}
              
              <button className="w-full py-2 mt-4 text-xs font-medium text-muted-foreground border border-dashed border-border rounded hover:border-primary hover:text-primary transition-colors">
                + Add New Page
              </button>
            </motion.div>
          )}
          
          {activeTab === "assets" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              key="assets"
              className="text-center py-10 text-muted-foreground text-sm"
            >
              <FolderOpen className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>No assets uploaded yet.</p>
              <button className="mt-4 px-4 py-2 bg-secondary text-secondary-foreground rounded text-xs font-medium hover:bg-secondary/80">
                Upload Image
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-muted/10">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Settings className="w-4 h-4" />
          <span>Project Settings</span>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors relative overflow-hidden",
        active ? "text-primary bg-card" : "text-muted-foreground hover:bg-card/50 hover:text-foreground"
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="text-[10px] font-medium">{label}</span>
      {active && (
        <motion.div 
          layoutId="activeTabIndicator"
          className="absolute top-0 left-0 right-0 h-[2px] bg-primary shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
        />
      )}
    </button>
  );
}

function DraggableComponent({ type }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `new-${type}`,
    data: { type, isNew: true }
  });

  const component = COMPONENT_MAP[type];
  if (!component) return null;
  const Icon = component.icon;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        "flex flex-col items-center gap-2 p-3 rounded-lg border border-border bg-background cursor-grab active:cursor-grabbing hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all group",
        isDragging && "opacity-50 ring-2 ring-primary"
      )}
    >
      <div className="w-10 h-10 rounded bg-secondary flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">{component.label}</span>
    </div>
  );
}
