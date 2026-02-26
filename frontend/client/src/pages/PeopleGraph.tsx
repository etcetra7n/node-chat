import { useState } from "react";
import { GraphCanvas } from "@/components/GraphCanvas";
import { usePeopleGraph } from "@/hooks/use-graphs";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PeopleGraph() {
  const { data, isLoading } = usePeopleGraph();
  const [selectedNode, setSelectedNode] = useState<any>(null);

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col relative animate-in fade-in duration-700">
      <div className="absolute top-0 left-0 z-10 p-4 pointer-events-none">
        <h2 className="text-3xl font-display font-bold text-white text-glow mb-1">People Graph</h2>
        <p className="text-white/60 text-sm">Visualize connections between users based on shared interests.</p>
      </div>

      <div className="flex-1 rounded-3xl overflow-hidden border border-white/5 bg-black relative">
        <GraphCanvas 
          data={data} 
          isLoading={isLoading} 
          type="people" 
          nodeColor="#00f3ff"
          onNodeClick={setSelectedNode}
        />
      </div>

      {/* Floating Info Panel */}
      {selectedNode && (
        <div className="absolute top-4 right-4 w-80 z-20 animate-in slide-in-from-right-10 duration-300">
          <Card className="bg-black/80 backdrop-blur-xl border-primary/30 shadow-[0_0_50px_-10px_rgba(0,0,0,0.5)]">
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
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg font-display">{selectedNode.name}</CardTitle>
                  <CardDescription className="text-xs">User Profile</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="py-4 border-t border-white/10">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Stats</h4>
                 <div className="grid grid-cols-2 gap-2 text-sm">
                   <div className="bg-white/5 rounded p-2">
                     <p className="text-xs text-white/50">Connections</p>
                     <p className="font-mono font-bold">{selectedNode.val || 0}</p>
                   </div>
                   <div className="bg-white/5 rounded p-2">
                     <p className="text-xs text-white/50">Group</p>
                     <p className="font-mono font-bold">#{selectedNode.group || 0}</p>
                   </div>
                 </div>
              </div>
              <div className="py-2">
                 <p className="text-xs text-muted-foreground italic">
                   Connect with this user to see more shared interests.
                 </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
