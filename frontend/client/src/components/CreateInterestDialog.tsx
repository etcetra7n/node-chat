import { useState } from "react";
import { useCreateInterest } from "@/hooks/use-interests";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CreateInterestDialog({ 
  prefill, 
  onSuccess 
}: { 
  prefill?: string;
  onSuccess?: (interest: any) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(prefill || "");
  const [category, setCategory] = useState("");
  const { toast } = useToast();
  
  const createMutation = useCreateInterest();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createMutation.mutate(
      { name, category: category || undefined },
      {
        onSuccess: (data) => {
          toast({
            title: "Interest Created",
            description: `Successfully created "${data.name}"`,
          });
          setOpen(false);
          setName("");
          setCategory("");
          onSuccess?.(data);
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.message,
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 border-dashed border-primary/30 hover:border-primary hover:bg-primary/5 text-primary">
          <Plus className="w-4 h-4" />
          Create New Interest
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">Create Interest</DialogTitle>
          <DialogDescription>
            Add a new interest to the global graph. Others will be able to see and select this.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Interest Name</Label>
            <Input
              id="name"
              placeholder="e.g. Astrophysics"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background border-input focus:border-primary focus:ring-primary/20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category (Optional)</Label>
            <Input
              id="category"
              placeholder="e.g. Science"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-background border-input focus:border-primary focus:ring-primary/20"
            />
          </div>
          <DialogFooter>
            <Button 
              type="submit" 
              disabled={createMutation.isPending || !name.trim()}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create Interest
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
