import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetTestimonials, useCreateTestimonial, useDeleteTestimonial } from "@workspace/api-client-react";
import { getGetTestimonialsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "./AdminLayout";

export default function AdminTestimonials() {
  const { data: testimonials = [], isLoading } = useGetTestimonials();
  const createTestimonial = useCreateTestimonial();
  const deleteTestimonial = useDeleteTestimonial();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", company: "", content: "", rating: 5, imageUrl: "" });

  const handleCreate = async () => {
    if (!form.name || !form.role || !form.content) {
      toast({ title: "Fill required fields", variant: "destructive" });
      return;
    }
    try {
      await createTestimonial.mutateAsync(form);
      queryClient.invalidateQueries({ queryKey: getGetTestimonialsQueryKey() });
      toast({ title: "Testimonial added" });
      setShowForm(false);
      setForm({ name: "", role: "", company: "", content: "", rating: 5, imageUrl: "" });
    } catch {
      toast({ title: "Failed to add", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this testimonial?")) return;
    try {
      await deleteTestimonial.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getGetTestimonialsQueryKey() });
      toast({ title: "Deleted" });
    } catch {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Testimonials</h1>
          <Button className="gap-2" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4" />
            Add Testimonial
          </Button>
        </div>

        {showForm && (
          <div className="bg-card border border-card-border rounded-2xl p-6 mb-6 space-y-4">
            <h2 className="font-semibold">New Testimonial</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Role *</Label>
                <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Company</Label>
                <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Rating (1-5)</Label>
                <Input type="number" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label>Image URL</Label>
                <Input placeholder="https://..." value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Review *</Label>
                <Textarea rows={3} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleCreate} disabled={createTestimonial.isPending}>
                {createTestimonial.isPending ? "Adding..." : "Add Testimonial"}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl h-36 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-card-border rounded-xl p-4 relative group"
              >
                <button
                  onClick={() => handleDelete(t.id)}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <div className="flex gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className={`w-3 h-3 ${j < t.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-3">"{t.content}"</p>
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}{t.company ? `, ${t.company}` : ""}</div>
              </motion.div>
            ))}
            {testimonials.length === 0 && (
              <div className="col-span-3 text-center py-12 text-muted-foreground text-sm">No testimonials yet</div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
