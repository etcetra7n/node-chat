import { useAuth } from "@/hooks/use-auth";
import { useUserInterests } from "@/hooks/use-interests";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, Network, TrendingUp, Plus } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: interests, isLoading } = useUserInterests();

  const StatCard = ({ title, value, icon: Icon, href, color }: any) => (
    <Link href={href}>
      <Card className="hover:border-primary/50 transition-all duration-300 cursor-pointer group bg-card/50 backdrop-blur border-white/5 overflow-hidden relative">
        <div className={`absolute top-0 right-0 p-24 rounded-full blur-[60px] opacity-10 group-hover:opacity-20 transition-opacity ${color}`} />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-white transition-colors">
            {title}
          </CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-display">{value}</div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-display bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Welcome back, {user?.firstName || user?.username}
          </h2>
          <p className="text-muted-foreground mt-1">Here's what's happening in your network.</p>
        </div>
        <Button asChild className="bg-primary text-black hover:bg-primary/90">
          <Link href="/profile">
            <Plus className="w-4 h-4 mr-2" />
            Add Interests
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard 
          title="My Interests" 
          value={isLoading ? "..." : interests?.length || 0} 
          icon={TrendingUp} 
          href="/profile"
          color="bg-primary"
        />
        <StatCard 
          title="People Graph" 
          value="Explore" 
          icon={Users} 
          href="/people"
          color="bg-secondary"
        />
        <StatCard 
          title="Interest Graph" 
          value="Visualize" 
          icon={Network} 
          href="/interests"
          color="bg-green-500"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-8">
        <Card className="col-span-4 bg-card/30 border-white/5">
          <CardHeader>
            <CardTitle>Your Interest Cloud</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">Loading...</div>
            ) : interests && interests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {interests.map((interest: any) => (
                  <div 
                    key={interest.id}
                    className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors cursor-default"
                  >
                    {interest.name}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center text-center border-2 border-dashed border-white/10 rounded-lg">
                <p className="text-muted-foreground mb-4">You haven't added any interests yet.</p>
                <Button variant="secondary" asChild>
                  <Link href="/profile">Start Building Your Profile</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <CardHeader>
            <CardTitle className="text-primary">Did you know?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Adding more interests improves your graph visibility. The more precise your interests, the more relevant connections you'll discover in the People Graph.
            </p>
            <Button className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/20" asChild>
              <Link href="/people">Explore Connections</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
