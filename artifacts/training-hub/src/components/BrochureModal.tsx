import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSendOtp, useVerifyOtp, useCreateLead } from "@workspace/api-client-react";
import { CheckCircle, Download, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  open: boolean;
  onClose: () => void;
  courseId?: number;
  courseName?: string;
  brochureUrl?: string;
}

export default function BrochureModal({ open, onClose, courseId, courseName, brochureUrl }: Props) {
  const [step, setStep] = useState<"form" | "otp" | "success">("form");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [otp, setOtp] = useState("");
  const { toast } = useToast();

  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();
  const createLead = useCreateLead();

  const handleSendOtp = async () => {
    if (!form.name || !form.email || !form.phone) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    try {
      const res = await sendOtp.mutateAsync({ phone: form.phone });
      toast({ title: res.message });
      setStep("otp");
    } catch {
      toast({ title: "Failed to send OTP", variant: "destructive" });
    }
  };

  const handleVerify = async () => {
    if (!otp) {
      toast({ title: "Please enter OTP", variant: "destructive" });
      return;
    }
    try {
      const res = await verifyOtp.mutateAsync({ phone: form.phone, otp });
      if (res.success) {
        await createLead.mutateAsync({
          ...form,
          courseId,
          courseName,
          type: "brochure",
        });
        setStep("success");
      } else {
        toast({ title: res.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "Verification failed", variant: "destructive" });
    }
  };

  const reset = () => {
    setStep("form");
    setForm({ name: "", email: "", phone: "" });
    setOtp("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="sm:max-w-md glass border-border/30">
        <DialogHeader>
          <DialogTitle className="gradient-text">
            {step === "success" ? "Download Ready!" : "Get Your Free Brochure"}
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {courseName && (
                <p className="text-sm text-muted-foreground">
                  Course: <span className="text-foreground font-medium">{courseName}</span>
                </p>
              )}
              <div className="space-y-1">
                <Label>Full Name</Label>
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
                <Label>Phone Number</Label>
                <Input
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <Button
                className="w-full"
                onClick={handleSendOtp}
                disabled={sendOtp.isPending}
              >
                {sendOtp.isPending ? "Sending OTP..." : "Send OTP"}
              </Button>
            </motion.div>
          )}

          {step === "otp" && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <p className="text-sm text-muted-foreground">
                OTP sent to <span className="text-foreground font-medium">{form.phone}</span>
              </p>
              <div className="space-y-1">
                <Label>Enter OTP</Label>
                <Input
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest"
                />
              </div>
              <Button
                className="w-full"
                onClick={handleVerify}
                disabled={verifyOtp.isPending}
              >
                {verifyOtp.isPending ? "Verifying..." : "Verify OTP"}
              </Button>
              <button
                className="text-xs text-muted-foreground hover:text-primary w-full text-center"
                onClick={handleSendOtp}
              >
                Resend OTP
              </button>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-4 py-4"
            >
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <p className="text-sm text-muted-foreground">
                Your brochure is ready! Choose how you want to access it.
              </p>
              <div className="flex gap-3">
                {brochureUrl ? (
                  <>
                    <a href={brochureUrl} download className="flex-1">
                      <Button className="w-full gap-2">
                        <Download className="w-4 h-4" />
                        Download
                      </Button>
                    </a>
                    <a href={brochureUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" className="w-full gap-2">
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                    </a>
                  </>
                ) : (
                  <div className="flex-1 text-sm text-muted-foreground text-center py-2">
                    Brochure will be emailed to {form.email}
                  </div>
                )}
              </div>
              <Button variant="ghost" className="w-full" onClick={reset}>
                Close
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
