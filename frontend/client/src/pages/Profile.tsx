import { useState } from "react";
import { useUserInterests, useInterests, useAddUserInterest, useRemoveUserInterest } from "@/hooks/use-interests";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Search, Loader2 } from "lucide-react";
import { CreateInterestDialog } from "@/components/CreateInterestDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/use-auth";

export default function Profile() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  
  // Data hooks
  const { data: myInterests, isLoading: loadingMyInterests } = useUserInterests();
  const { data: allInterests, isLoading: loadingSearch } = useInterests(search);
  
  // Mutations
  const addMutation = useAddUserInterest();
  const removeMutation = useRemoveUserInterest();

  const handleAdd = (id: number) => {
    addMutation.mutate(id);
  };

  const handleRemove = (id: number) => {
    if (confirm("Are you sure you want to remove this interest?")) {
      removeMutation.mutate(id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Header Profile Card */}
      <div className="bg-gradient-to-r from-card to-card/50 border border-white/5 rounded-3xl p-8 flex items-center gap-6 shadow-2xl">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary p-[2px] shadow-lg shadow-primary/20">
          <img 
            src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${user?.username}`} 
            className="w-full h-full rounded-full bg-black object-cover" 
            alt="Profile"
          />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">{user?.firstName} {user?.lastName}</h1>
          <p className="text-muted-foreground">@{user?.username}</p>
          <div className="mt-3 flex gap-2">
             <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
               {myInterests?.length || 0} Interests
             </span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Left: My Interests List */}
        <Card className="bg-card/50 backdrop-blur border-white/5 h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>My Interests</CardTitle>
            <CardDescription>Topics you have added to your graph node.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-0">
             <ScrollArea className="h-full pr-4">
               {loadingMyInterests ? (
                 <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
               ) : myInterests?.length === 0 ? (
                 <div className="text-center text-muted-foreground p-8 border border-dashed border-white/10 rounded-lg">
                   No interests added yet.
                 </div>
               ) : (
                 <div className="flex flex-wrap gap-2">
                   {myInterests?.map((interest: any) => (
                     <div 
                       key={interest.id}
                       className="group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-primary/50 transition-colors"
                     >
                       <span className="text-sm">{interest.name}</span>
                       <Button 
                         variant="ghost" 
                         size="icon" 
                         className="h-5 w-5 rounded-full hover:bg-destructive/20 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                         onClick={() => handleRemove(interest.id)}
                         disabled={removeMutation.isPending}
                       >
                         <Trash2 className="w-3 h-3" />
                       </Button>
                     </div>
                   ))}
                 </div>
               )}
             </ScrollArea>
          </CardContent>
        </Card>

        {/* Right: Search & Add */}
        <Card className="bg-card/50 backdrop-blur border-white/5 h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>Discover Interests</CardTitle>
            <CardDescription>Find and add new topics to your profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-1 flex flex-col min-h-0">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search topics..." 
                className="pl-9 bg-black/20 border-white/10 focus:border-primary"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex-1 min-h-0 relative">
               <ScrollArea className="h-full border border-white/5 rounded-md bg-black/20 p-2">
                  {loadingSearch ? (
                     <div className="flex justify-center p-4"><Loader2 className="animate-spin text-muted-foreground" /></div>
                  ) : (
                    <div className="space-y-1">
                      {allInterests?.map((interest: any) => {
                        const isAdded = myInterests?.some((mi: any) => mi.id === interest.id);
                        return (
                          <div key={interest.id} className="flex items-center justify-between p-2 rounded hover:bg-white/5 transition-colors">
                            <span className="text-sm">{interest.name}</span>
                            {isAdded ? (
                              <span className="text-xs text-muted-foreground px-2">Added</span>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="secondary" 
                                className="h-7 text-xs bg-white/10 hover:bg-primary hover:text-black"
                                onClick={() => handleAdd(interest.id)}
                                disabled={addMutation.isPending}
                              >
                                Add
                              </Button>
                            )}
                          </div>
                        );
                      })}
                      
                      {/* Empty State / Create Prompt */}
                      {!loadingSearch && allInterests?.length === 0 && search && (
                        <div className="text-center py-8 px-4">
                           <p className="text-sm text-muted-foreground mb-3">No matching interests found.</p>
                           <CreateInterestDialog 
                             prefill={search} 
                             onSuccess={(newInterest) => handleAdd(newInterest.id)}
                           />
                        </div>
                      )}
                    </div>
                  )}
               </ScrollArea>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
