import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetFaqs, useCreateFaq, useDeleteFaq } from "@workspace/api-client-react";
import { getGetFaqsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "./AdminLayout";

export default function AdminFaqs() {
  const { data: faqs = [], isLoading } = useGetFaqs();
  const createFaq = useCreateFaq();
  const deleteFaq = useDeleteFaq();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ question: "", answer: "", category: "" });

  const handleCreate = async () => {
    if (!form.question || !form.answer) {
      toast({ title: "Fill required fields", variant: "destructive" });
      return;
    }
    try {
      await createFaq.mutateAsync({ ...form, order: faqs.length });
      queryClient.invalidateQueries({ queryKey: getGetFaqsQueryKey() });
      toast({ title: "FAQ added" });
      setShowForm(false);
      setForm({ question: "", answer: "", category: "" });
    } catch {
      toast({ title: "Failed to add", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this FAQ?")) return;
    try {
      await deleteFaq.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getGetFaqsQueryKey() });
      toast({ title: "Deleted" });
    } catch {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">FAQs</h1>
          <Button className="gap-2" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4" />
            Add FAQ
          </Button>
        </div>

        {showForm && (
          <div className="bg-card border border-card-border rounded-2xl p-6 mb-6 space-y-4">
            <h2 className="font-semibold">New FAQ</h2>
            <div className="space-y-1">
              <Label>Question *</Label>
              <Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Answer *</Label>
              <Textarea rows={3} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <Input placeholder="e.g. Enrollment, Fees, Placement" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleCreate} disabled={createFaq.isPending}>
                {createFaq.isPending ? "Adding..." : "Add FAQ"}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl h-20 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-card border border-card-border rounded-xl p-4 flex gap-4 group"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm mb-1">{faq.question}</div>
                  <div className="text-sm text-muted-foreground">{faq.answer}</div>
                  {faq.category && (
                    <span className="text-xs mt-1 inline-block bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                      {faq.category}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(faq.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex-shrink-0 h-fit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
            {faqs.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-sm">No FAQs yet</div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
