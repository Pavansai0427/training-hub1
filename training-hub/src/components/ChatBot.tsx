import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const FAQ_RESPONSES: Record<string, string> = {
  courses: "We offer 12 premium courses including MERN Stack, AI & ML, Data Science, Python Full Stack, Flutter, Digital Marketing, and more!",
  duration: "Course durations range from 3 to 6 months depending on the program.",
  fee: "Please contact our counselors via WhatsApp or the Contact page for fee details and special discounts.",
  placement: "We have a 94.5% placement rate with 150+ hiring partners including top tech companies.",
  certificate: "Yes, all courses come with industry-recognized certificates upon completion.",
  enroll: "You can enroll by clicking 'Enroll Now' on any course page or contact us on WhatsApp.",
  demo: "Yes! We offer free demo classes. Contact us to schedule one.",
  online: "We offer both online and offline modes of learning.",
  default: "I can help you with course details, fees, placements, and enrollment. What would you like to know?",
};

function getBotResponse(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes("course") || msg.includes("program")) return FAQ_RESPONSES.courses;
  if (msg.includes("duration") || msg.includes("how long")) return FAQ_RESPONSES.duration;
  if (msg.includes("fee") || msg.includes("cost") || msg.includes("price")) return FAQ_RESPONSES.fee;
  if (msg.includes("placement") || msg.includes("job") || msg.includes("hire")) return FAQ_RESPONSES.placement;
  if (msg.includes("certificate") || msg.includes("certification")) return FAQ_RESPONSES.certificate;
  if (msg.includes("enroll") || msg.includes("join") || msg.includes("register")) return FAQ_RESPONSES.enroll;
  if (msg.includes("demo") || msg.includes("trial")) return FAQ_RESPONSES.demo;
  if (msg.includes("online") || msg.includes("offline") || msg.includes("mode")) return FAQ_RESPONSES.online;
  return FAQ_RESPONSES.default;
}

interface Message {
  id: number;
  text: string;
  from: "user" | "bot";
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, text: "Hi! I'm SkillBot. Ask me about courses, fees, placements, or enrollment.", from: "bot" },
  ]);
  const [input, setInput] = useState("");

  const send = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now(), text: input, from: "user" };
    const botMsg: Message = {
      id: Date.now() + 1,
      text: getBotResponse(input),
      from: "bot",
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  return (
    <>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 2.5, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-24 right-6 z-50 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-2xl shadow-primary/30"
      >
        {open ? <X className="w-5 h-5" /> : <Bot className="w-6 h-6" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-40 right-6 z-50 w-80 rounded-2xl overflow-hidden shadow-2xl border border-border glass"
          >
            <div className="bg-primary px-4 py-3 flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary-foreground" />
              <span className="text-primary-foreground font-semibold text-sm">SkillBot</span>
              <span className="ml-auto text-xs text-primary-foreground/70">Online</span>
            </div>

            <div className="bg-background/90 h-64 overflow-y-auto p-3 space-y-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                      msg.from === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-background/90 p-3 border-t border-border flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask me anything..."
                className="flex-1 text-xs h-8"
              />
              <Button size="sm" className="h-8 w-8 p-0" onClick={send}>
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
