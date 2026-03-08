import { useDroppable } from "@dnd-kit/core";
import { useProject, useEditorStore, useUpdateProject } from "@/hooks/use-project.js";
import { COMPONENT_MAP } from "@/lib/component-map.jsx";
import { cn } from "@/lib/utils.js";
import { motion } from "framer-motion";

// Recursive Node Renderer
const NodeRenderer = ({ node, isPreview = false }) => {
  const { setSelectedNode, selectedNodeId } = useEditorStore();
  const componentDef = COMPONENT_MAP[node.name.toLowerCase().replace("block", "").replace("section", "")] || COMPONENT_MAP[node.name.toLowerCase()];

  if (!componentDef) {
    return <div className="p-4 text-red-500 bg-red-500/10 border border-red-500 rounded">Unknown Component: {node.name}</div>;
  }

  const Component = componentDef.render;
  const isSelected = selectedNodeId === node.id;

  // Handle click to select
  const handleClick = (e) => {
    e.stopPropagation();
    if (!isPreview) setSelectedNode(node.id);
  };

  return (
    <div 
      className={cn(
        "relative transition-all duration-200 group", 
        !isPreview && "hover:outline hover:outline-1 hover:outline-primary/50 cursor-default",
        isSelected && !isPreview && "outline outline-2 outline-primary z-10 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]"
      )}
      onClick={handleClick}
    >
      {/* Label tag when selected */}
      {isSelected && !isPreview && (
        <div className="absolute -top-6 left-0 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-t-sm pointer-events-none uppercase tracking-wider">
          {componentDef.label}
        </div>
      )}

      <Component {...node.props}>
        {node.children && node.children.map((child) => (
          <NodeRenderer key={child.id} node={child} isPreview={isPreview} />
        ))}
      </Component>
    </div>
  );
};

export function Canvas() {
  const { setNodeRef, isOver } = useDroppable({ id: "canvas-root" });
  const { data: project, isLoading } = useProject();
  const activePageId = useEditorStore((state) => state.activePageId);
  
  const activePage = project?.pages.find((p) => p.id === activePageId);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background/50 backdrop-blur-sm z-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">Loading Project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-black/40 relative overflow-hidden flex flex-col">
       {/* Canvas Toolbar */}
       <div className="h-12 bg-card/30 border-b border-border flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
             <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
             <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
          </div>
          <div className="bg-background/50 border border-border/50 rounded-full px-4 py-1 text-xs text-muted-foreground font-mono">
            {activePage?.route || "/"} - 1280px
          </div>
          <div className="w-10" />
       </div>

      <div className="flex-1 overflow-auto p-8 flex justify-center canvas-grid" onClick={() => useEditorStore.getState().setSelectedNode(null)}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          ref={setNodeRef}
          className={cn(
            "w-[100%] max-w-[1200px] bg-background min-h-[800px] shadow-2xl rounded-sm transition-all duration-300 border",
            isOver ? "border-primary ring-4 ring-primary/10 scale-[1.01]" : "border-border"
          )}
        >
          {activePage?.nodes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border/50 m-4 rounded-lg bg-card/10">
              <p className="text-lg font-medium">Empty Page</p>
              <p className="text-sm opacity-60">Drag components here to start building</p>
            </div>
          ) : (
            activePage?.nodes.map((node) => (
              <NodeRenderer key={node.id} node={node} />
            ))
          )}
        </motion.div>
      </div>
    </div>
  );
}
