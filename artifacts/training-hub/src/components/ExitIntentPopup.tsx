import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateLead } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function ExitIntentPopup() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const { toast } = useToast();
  const createLead = useCreateLead();

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("exitPopupShown");
    if (alreadyShown) {
      setDismissed(true);
      return;
    }

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !dismissed) {
        setShow(true);
        sessionStorage.setItem("exitPopupShown", "true");
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [dismissed]);

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.phone) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    try {
      await createLead.mutateAsync({ ...form, type: "contact" });
      setSubmitted(true);
      setTimeout(() => setShow(false), 2000);
    } catch {
      toast({ title: "Failed to submit. Try again.", variant: "destructive" });
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShow(false)}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass border border-border/30 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl"
          >
            <button
              onClick={() => setShow(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            {!submitted ? (
              <>
                <div className="text-4xl mb-3">Wait!</div>
                <h2 className="text-2xl font-bold mb-2">
                  Don't miss out on your <span className="gradient-text">dream career</span>
                </h2>
                <p className="text-muted-foreground text-sm mb-6">
                  Get a free counseling session and course guide delivered to your inbox.
                </p>
                <div className="space-y-3 text-left">
                  <div className="space-y-1">
                    <Label>Name</Label>
                    <Input
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Phone</Label>
                    <Input
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleSubmit}
                    disabled={createLead.isPending}
                  >
                    {createLead.isPending ? "Submitting..." : "Get Free Counseling"}
                  </Button>
                  <button
                    className="text-xs text-muted-foreground hover:text-foreground w-full text-center"
                    onClick={() => setShow(false)}
                  >
                    No thanks, I'll miss out
                  </button>
                </div>
              </>
            ) : (
              <div className="py-8">
                <div className="text-5xl mb-4">✓</div>
                <h3 className="text-xl font-bold text-green-400">You're on the list!</h3>
                <p className="text-muted-foreground text-sm mt-2">
                  We'll reach out to you shortly.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
