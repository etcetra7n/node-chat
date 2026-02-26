import { useState } from "react";
import { GraphCanvas } from "@/components/GraphCanvas";
import { useInterestGraph } from "@/hooks/use-graphs";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Network, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InterestGraph() {
  const { data, isLoading } = useInterestGraph();
  const [selectedNode, setSelectedNode] = useState<any>(null);

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col relative animate-in fade-in duration-700">
      <div className="absolute top-0 left-0 z-10 p-4 pointer-events-none">
        <h2 className="text-3xl font-display font-bold text-white text-glow-purple mb-1">Interest Graph</h2>
        <p className="text-white/60 text-sm">Explore how different topics cluster together.</p>
      </div>

      <div className="flex-1 rounded-3xl overflow-hidden border border-white/5 bg-black relative">
        <GraphCanvas 
          data={data} 
          isLoading={isLoading} 
          type="interests"
          nodeColor="#bc13fe"
          linkColor="rgba(188, 19, 254, 0.2)"
          onNodeClick={setSelectedNode}
        />
      </div>

      {/* Floating Info Panel */}
      {selectedNode && (
        <div className="absolute top-4 right-4 w-80 z-20 animate-in slide-in-from-right-10 duration-300">
          <Card className="bg-black/80 backdrop-blur-xl border-secondary/30 shadow-[0_0_50px_-10px_rgba(0,0,0,0.5)]">
            <CardHeader className="relative pb-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 h-8 w-8 text-muted-foreground hover:text-white"
                onClick={() => setSelectedNode(null)}
              >
                <X className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center border border-secondary/30">
                  <Network className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <CardTitle className="text-lg font-display">{selectedNode.name}</CardTitle>
                  <CardDescription className="text-xs">Topic Node</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="py-4 border-t border-white/10">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Metrics</h4>
                 <div className="grid grid-cols-2 gap-2 text-sm">
                   <div className="bg-white/5 rounded p-2">
                     <p className="text-xs text-white/50">Popularity</p>
                     <p className="font-mono font-bold">{selectedNode.val || 1}</p>
                   </div>
                   <div className="bg-white/5 rounded p-2">
                     <p className="text-xs text-white/50">Cluster</p>
                     <p className="font-mono font-bold">#{selectedNode.group || 0}</p>
                   </div>
                 </div>
              </div>
              <div className="mt-2">
                <Button className="w-full bg-secondary hover:bg-secondary/90 text-white" size="sm">
                  Add to My Interests
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
