import { useEffect, useRef, useState, useMemo } from 'react';
import ForceGraph2D, { type ForceGraphMethods } from 'react-force-graph-2d';
import { useTheme } from '@/hooks/use-theme'; // Assuming you might have theme hook, otherwise default dark
import { Loader2, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { Button } from './ui/button';

interface Node {
  id: string | number;
  name: string;
  val?: number;
  group?: number;
  img?: string;
  [key: string]: any;
}

interface Link {
  source: string | number;
  target: string | number;
  value?: number;
}

interface GraphData {
  nodes: Node[];
  links: Link[];
}

interface GraphCanvasProps {
  data?: GraphData;
  isLoading: boolean;
  onNodeClick?: (node: Node) => void;
  nodeColor?: string;
  linkColor?: string;
  type: 'people' | 'interests';
}

export function GraphCanvas({ 
  data, 
  isLoading, 
  onNodeClick, 
  nodeColor = '#00f3ff', 
  linkColor = 'rgba(255,255,255,0.15)',
  type 
}: GraphCanvasProps) {
  const fgRef = useRef<ForceGraphMethods>();
  const [dimensions, setDimensions] = useState({ w: 800, h: 600 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Resize handler
  useEffect(() => {
    function handleResize() {
      if (containerRef.current) {
        setDimensions({
          w: containerRef.current.offsetWidth,
          h: containerRef.current.offsetHeight
        });
      }
    }
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Init
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Center graph when data loads
  useEffect(() => {
    if (data && !isLoading && fgRef.current) {
      setTimeout(() => {
        fgRef.current?.d3Force('charge')?.strength(-120);
        fgRef.current?.zoomToFit(400, 50);
      }, 500);
    }
  }, [data, isLoading]);

  const handleZoomIn = () => {
    fgRef.current?.zoom(fgRef.current.zoom() * 1.2, 200);
  };

  const handleZoomOut = () => {
    fgRef.current?.zoom(fgRef.current.zoom() / 1.2, 200);
  };

  const handleFit = () => {
    fgRef.current?.zoomToFit(400, 50);
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-black/20 backdrop-blur-sm rounded-3xl border border-white/5">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground animate-pulse">Constructing Neural Graph...</p>
      </div>
    );
  }

  if (!data || data.nodes.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black/20 rounded-3xl border border-white/5">
        <div className="text-center p-8">
          <p className="text-xl font-display font-bold text-muted-foreground mb-2">No Data Visible</p>
          <p className="text-muted-foreground">Add interests to your profile to see connections populate.</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full relative rounded-3xl overflow-hidden border border-white/5 bg-[#050505] shadow-2xl shadow-black">
      <ForceGraph2D
        ref={fgRef}
        width={dimensions.w}
        height={dimensions.h}
        graphData={data}
        nodeLabel="name"
        nodeColor={(node: any) => node.group === 1 ? '#bc13fe' : nodeColor} // Highlight current user or specific groups
        nodeRelSize={6}
        linkColor={() => linkColor}
        linkWidth={1}
        backgroundColor="#050505"
        onNodeClick={(node) => {
          fgRef.current?.centerAt(node.x, node.y, 400);
          fgRef.current?.zoom(2.5, 400);
          onNodeClick?.(node as Node);
        }}
        nodeCanvasObject={(node: any, ctx, globalScale) => {
          const label = node.name;
          const fontSize = 12/globalScale;
          const r = 4;

          // Glow effect
          const shadowBlur = type === 'people' ? 10 : 15;
          const shadowColor = type === 'people' ? nodeColor : '#bc13fe';
          
          ctx.shadowColor = shadowColor;
          ctx.shadowBlur = shadowBlur;
          
          // Draw node
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, 2 * Math.PI, false);
          ctx.fillStyle = node.group === 1 ? '#fff' : (type === 'people' ? nodeColor : '#bc13fe');
          ctx.fill();

          // Reset shadow for text
          ctx.shadowBlur = 0;

          // Draw image if exists (people)
          if (node.img && type === 'people') {
             // In a real implementation, you'd cache these images
             // Simple circle fallback for now is safest for canvas
          }

          // Draw label
          if (globalScale > 1.5) {
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.fillText(label, node.x, node.y + r + fontSize);
          }
        }}
        enableNodeDrag={false}
      />
      
      {/* Controls Overlay */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2">
        <Button size="icon" variant="secondary" onClick={handleZoomIn} className="rounded-full bg-card/80 backdrop-blur border border-white/10 hover:bg-white/10">
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={handleZoomOut} className="rounded-full bg-card/80 backdrop-blur border border-white/10 hover:bg-white/10">
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={handleFit} className="rounded-full bg-card/80 backdrop-blur border border-white/10 hover:bg-white/10">
          <Maximize className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="absolute top-6 left-6 pointer-events-none">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
          {type === 'people' ? 'Network Topology // Users' : 'Semantic Map // Interests'}
        </h3>
      </div>
    </div>
  );
}
