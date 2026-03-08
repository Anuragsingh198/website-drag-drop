import { DndContext, DragOverlay, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import { Sidebar } from "@/components/Sidebar.jsx";
import { Inspector } from "@/components/Inspector.jsx";
import { Canvas } from "@/components/Canvas.jsx";
import { useProject, useUpdateProject, useEditorStore } from "@/hooks/use-project.js";
import { COMPONENT_MAP } from "@/lib/component-map.jsx";
import { createPortal } from "react-dom";
import { nanoid } from "nanoid";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast.js";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { useResetProject } from "@/hooks/use-project.js";

export default function Editor() {
  const { data: project, isLoading } = useProject();
  const { mutate: updateProject, isPending: isSaving } = useUpdateProject();
  const { mutate: resetProject, isPending: isResetting } = useResetProject();
  const { activePageId, setIsDragging } = useEditorStore();
  const { toast } = useToast();
  
  const [activeDragType, setActiveDragType] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 } 
    })
  );

  const handleDragStart = (event) => {
    setIsDragging(true);
    setActiveDragType(event.active.data.current?.type);
  };

  const handleDragEnd = (event) => {
    setIsDragging(false);
    setActiveDragType(null);
    const { active, over } = event;

    if (!over || !project || !activePageId) return;

    // Dropped onto canvas
    if (over.id === "canvas-root" && active.data.current?.isNew) {
      const type = active.data.current.type;
      const componentDef = COMPONENT_MAP[type];
      
      if (!componentDef) return;

      const newNode = {
        id: nanoid(),
        type: "component",
        name: type,
        props: { ...componentDef.defaultProps },
        children: []
      };

      // Update state
      const activePage = project.pages.find(p => p.id === activePageId);
      if (!activePage) return;

      const newPages = project.pages.map(p => {
        if (p.id === activePageId) {
          return {
            ...p,
            nodes: [...p.nodes, newNode]
          };
        }
        return p;
      });

      updateProject({ pages: newPages });
      
      toast({
        title: "Component Added",
        description: `Added ${componentDef.label} to the canvas.`,
      });
    }
  };
  
  const handleReset = () => {
    if (confirm("Are you sure? This will restore the default template.")) {
      resetProject();
    }
  };

  if (isLoading) return <div className="h-screen w-screen flex items-center justify-center bg-background text-foreground"><Loader2 className="animate-spin mr-2" /> Loading Editor...</div>;

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex h-screen w-screen bg-background overflow-hidden font-sans text-foreground">
        
        {/* Left Sidebar */}
        <Sidebar />

        {/* Center Canvas */}
        <main className="flex-1 flex flex-col relative min-w-0">
          {/* Top Bar Actions */}
          <div className="absolute top-4 right-8 z-50 flex gap-2">
            <button 
               onClick={handleReset}
               disabled={isResetting}
               className="bg-card/80 backdrop-blur border border-border text-muted-foreground hover:text-foreground px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 shadow-lg transition-all hover:scale-105"
            >
               {isResetting ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
               Reset Demo
            </button>
            <button 
               className="bg-primary text-primary-foreground px-6 py-2 rounded-full text-xs font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all hover:scale-105 flex items-center gap-2"
            >
              {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
              Publish
            </button>
          </div>
          
          <Canvas />
        </main>

        {/* Right Inspector */}
        <Inspector />

        {/* Drag Overlay Preview */}
        {createPortal(
          <DragOverlay>
            {activeDragType && (
              <div className="bg-card border border-primary text-primary px-4 py-2 rounded shadow-xl opacity-80 cursor-grabbing font-medium text-sm flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                 Adding {COMPONENT_MAP[activeDragType]?.label || "Component"}
              </div>
            )}
          </DragOverlay>,
          document.body
        )}
      </div>
    </DndContext>
  );
}
