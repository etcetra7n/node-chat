import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Network, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

// Background effect component
function GraphBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-secondary/20 rounded-full blur-[120px]" />
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col relative overflow-hidden">
      <GraphBackground />
      
      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Network className="w-8 h-8 text-primary" />
          <span className="text-2xl font-bold font-display tracking-tight">Nexus</span>
        </div>
        <Button variant="outline" className="border-white/10 hover:bg-white/5" asChild>
           <a href="/api/login">Sign In</a>
        </Button>
      </header>

      {/* Hero */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center text-center px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-medium text-white/70">Visualizing Human Connections</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold font-display max-w-4xl leading-[1.1] mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
          Explore the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary text-glow">Hidden Network</span> of Interests
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
          Nexus maps the relationships between people and their passions. Discover who shares your world and explore how topics connect in unexpected ways.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          <Button size="lg" className="bg-primary text-black hover:bg-primary/90 font-semibold text-lg px-8 h-12 shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:shadow-[0_0_30px_rgba(0,243,255,0.5)] transition-all" asChild>
            <a href="/api/login">
              Connect with Replit <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-white/30 text-sm">
        <p>© 2024 Nexus Graph. Powered by Replit.</p>
      </footer>
    </div>
  );
}
