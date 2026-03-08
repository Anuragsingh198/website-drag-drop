import { useProject, useUpdateProject, useEditorStore } from "@/hooks/use-project.js";
import { COMPONENT_MAP } from "@/lib/component-map.jsx";
import { cn } from "@/lib/utils.js";
import { X, Copy, Trash2, Paintbrush, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { useState } from "react";

export function Inspector() {
  const { selectedNodeId, setSelectedNode } = useEditorStore();
  const { data: project } = useProject();
  const { mutate: updateProject } = useUpdateProject();
  const [activeTab, setActiveTab] = useState("props");

  // Helper to find node in tree
  const findNode = (nodes, id) => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNode(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const activePage = project?.pages.find(p => p.id === useEditorStore.getState().activePageId);
  const selectedNode = activePage && selectedNodeId ? findNode(activePage.nodes, selectedNodeId) : null;
  const componentDef = selectedNode ? COMPONENT_MAP[selectedNode.name.toLowerCase().replace("block", "").replace("section", "")] || COMPONENT_MAP[selectedNode.name.toLowerCase()] : null;

  if (!selectedNode) {
    return (
      <div className="w-[300px] bg-card border-l border-border p-8 flex flex-col items-center justify-center text-center text-muted-foreground z-10">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Paintbrush className="w-8 h-8 opacity-20" />
        </div>
        <h3 className="font-medium text-foreground mb-1">No Selection</h3>
        <p className="text-sm">Select an element on the canvas to edit its properties.</p>
      </div>
    );
  }

  const handleUpdateProp = (key, value) => {
    if (!project || !activePage) return;

    // Deep clone the graph structure to modify it
    const newPages = [...project.pages];
    const pageIndex = newPages.findIndex(p => p.id === activePage.id);
    if (pageIndex === -1) return;

    // Recursive update function
    const updateNodeInTree = (nodes) => {
      return nodes.map(node => {
        if (node.id === selectedNodeId) {
          return { ...node, props: { ...node.props, [key]: value } };
        }
        if (node.children) {
          return { ...node, children: updateNodeInTree(node.children) };
        }
        return node;
      });
    };

    newPages[pageIndex] = {
      ...newPages[pageIndex],
      nodes: updateNodeInTree(newPages[pageIndex].nodes)
    };

    updateProject({ pages: newPages });
  };

  const handleDelete = () => {
     if (!project || !activePage) return;
     const newPages = [...project.pages];
     const pageIndex = newPages.findIndex(p => p.id === activePage.id);
     
     const deleteNodeFromTree = (nodes) => {
       return nodes.filter(n => n.id !== selectedNodeId).map(n => ({
         ...n,
         children: deleteNodeFromTree(n.children)
       }));
     };

     newPages[pageIndex] = {
        ...newPages[pageIndex],
        nodes: deleteNodeFromTree(newPages[pageIndex].nodes)
     };

     updateProject({ pages: newPages });
     setSelectedNode(null);
  };

  return (
    <div className="w-[300px] bg-card border-l border-border flex flex-col h-full z-10 shadow-[-4px_0_20px_rgba(0,0,0,0.1)]">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm sticky top-0">
        <div className="flex items-center gap-2">
           <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center text-primary">
              {componentDef?.icon && <componentDef.icon className="w-3 h-3" />}
           </div>
           <span className="font-semibold text-sm truncate max-w-[120px]">{componentDef?.label || selectedNode.name}</span>
        </div>
        <button onClick={() => setSelectedNode(null)} className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button 
           onClick={() => setActiveTab("props")}
           className={cn("flex-1 py-3 text-xs font-medium transition-colors border-b-2", activeTab === "props" ? "border-primary text-primary bg-primary/5" : "border-transparent text-muted-foreground hover:text-foreground")}
        >
          Properties
        </button>
        <button 
           onClick={() => setActiveTab("code")}
           className={cn("flex-1 py-3 text-xs font-medium transition-colors border-b-2", activeTab === "code" ? "border-primary text-primary bg-primary/5" : "border-transparent text-muted-foreground hover:text-foreground")}
        >
          Code
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {activeTab === "props" ? (
           <div className="p-4 space-y-6">
              {/* Actions */}
              <div className="grid grid-cols-2 gap-2">
                 <button className="flex items-center justify-center gap-2 py-2 px-3 rounded bg-secondary hover:bg-secondary/80 text-xs font-medium transition-colors border border-border">
                    <Copy className="w-3 h-3" /> Duplicate
                 </button>
                 <button onClick={handleDelete} className="flex items-center justify-center gap-2 py-2 px-3 rounded bg-destructive/10 hover:bg-destructive/20 text-destructive text-xs font-medium transition-colors border border-destructive/20">
                    <Trash2 className="w-3 h-3" /> Delete
                 </button>
              </div>

              <div className="h-px bg-border" />

              {/* Dynamic Property Inputs */}
              {Object.entries(selectedNode.props).map(([key, value]) => (
                <div key={key} className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground capitalize flex items-center justify-between">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  
                  {typeof value === "string" && key.includes("color") ? (
                    <div className="flex gap-2">
                      <input 
                        type="color" 
                        value={value} 
                        onChange={(e) => handleUpdateProp(key, e.target.value)}
                        className="w-8 h-8 rounded border border-border bg-transparent p-0 cursor-pointer" 
                      />
                      <input 
                        type="text" 
                        value={value}
                        onChange={(e) => handleUpdateProp(key, e.target.value)}
                        className="flex-1 bg-background border border-border rounded px-2 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                      />
                    </div>
                  ) : typeof value === "number" ? (
                    <input 
                      type="number"
                      value={value}
                      onChange={(e) => handleUpdateProp(key, Number(e.target.value))}
                      className="w-full bg-background border border-border rounded px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                    />
                  ) : key === "align" ? (
                    <div className="flex bg-secondary rounded p-1">
                      {["left", "center", "right"].map((align) => (
                         <button 
                            key={align}
                            onClick={() => handleUpdateProp(key, align)}
                            className={cn("flex-1 py-1 rounded flex justify-center hover:bg-background/50", value === align ? "bg-background shadow-sm text-primary" : "text-muted-foreground")}
                         >
                            {align === "left" && <AlignLeft className="w-3 h-3" />}
                            {align === "center" && <AlignCenter className="w-3 h-3" />}
                            {align === "right" && <AlignRight className="w-3 h-3" />}
                         </button>
                      ))}
                    </div>
                  ) : (
                    <input 
                      type="text"
                      value={value}
                      onChange={(e) => handleUpdateProp(key, e.target.value)}
                      className="w-full bg-background border border-border rounded px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                    />
                  )}
                </div>
              ))}
           </div>
        ) : (
           <div className="p-4">
              <div className="bg-[#0D1117] rounded-lg p-4 text-[10px] font-mono leading-relaxed overflow-x-auto text-gray-300 border border-border">
                 <span className="text-pink-400">&lt;{selectedNode.name}</span>
                 {Object.entries(selectedNode.props).map(([key, val]) => (
                    <div key={key} className="pl-4">
                       <span className="text-purple-400">{key}</span>=
                       <span className="text-green-400">"{val}"</span>
                    </div>
                 ))}
                 <span className="text-pink-400">/&gt;</span>
              </div>
           </div>
        )}
      </div>
    </div>
  );
}
