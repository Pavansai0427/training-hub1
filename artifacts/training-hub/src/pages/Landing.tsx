import { useState, useRef, useEffect } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  ChevronRight,
  Star,
  Users,
  Award,
  TrendingUp,
  Play,
  ArrowRight,
  Building2,
  Download,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetTrendingCourses, useGetSiteStats, useGetTestimonials, useGetFaqs } from "@workspace/api-client-react";
import CourseCard from "@/components/CourseCard";
import BrochureModal from "@/components/BrochureModal";
import ExitIntentPopup from "@/components/ExitIntentPopup";

const PARTNERS = [
  "TCS", "Infosys", "Wipro", "HCL", "Cognizant", "Capgemini", "Tech Mahindra", "Accenture"
];

function HeroParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-primary/30"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
}

export default function Landing() {
  const [brochureOpen, setBrochureOpen] = useState(false);
  const { data: trending = [] } = useGetTrendingCourses();
  const { data: stats } = useGetSiteStats();
  const { data: testimonials = [] } = useGetTestimonials();
  const { data: faqs = [] } = useGetFaqs();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  return (
    <div className="min-h-screen">
      <ExitIntentPopup />

      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity }}
        className="relative min-h-screen flex items-center pt-16 hero-gradient overflow-hidden"
      >
        <HeroParticles />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,hsl(238,74%,25%,0.4),transparent_60%)]" />

        <motion.div
          style={{ y: heroY }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-8">
              <TrendingUp className="w-4 h-4" />
              India's fastest growing tech training hub
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6">
              <span className="text-foreground">Build skills that</span>
              <br />
              <span className="gradient-text">land real jobs</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Industry-ready training in tech, AI, and digital skills. Hands-on projects, expert mentors, and guaranteed placement support.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/courses">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button size="lg" className="gap-2 text-base px-8 h-12 shadow-lg shadow-primary/30">
                    Explore Courses <ArrowRight className="w-4 h-4" />
                  </Button>
                </motion.div>
              </Link>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2 text-base px-8 h-12 border-primary/30 hover:border-primary"
                  onClick={() => setBrochureOpen(true)}
                >
                  <Download className="w-4 h-4" />
                  Download Brochure
                </Button>
              </motion.div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
          >
            {[
              { label: "Learners Trained", value: `${(stats?.totalLearners ?? 12500).toLocaleString()}+`, icon: Users },
              { label: "Placement Rate", value: `${stats?.placementRate ?? 94.5}%`, icon: Award },
              { label: "Average Rating", value: `${stats?.avgRating ?? 4.8}/5`, icon: Star },
              { label: "Hiring Partners", value: `${stats?.companiesHiring ?? 150}+`, icon: Building2 },
            ].map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="glass rounded-2xl p-5 text-center"
              >
                <Icon className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-2xl font-extrabold gradient-text">{value}</div>
                <div className="text-xs text-muted-foreground mt-1">{label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Trending Courses */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <div className="text-sm text-primary font-medium mb-1">What's Hot</div>
            <h2 className="text-3xl font-bold">Trending Courses</h2>
          </div>
          <Link href="/courses">
            <Button variant="outline" className="gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>

        {trending.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trending.map((course, i) => (
              <CourseCard key={course.id} course={course} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner - Enroll */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto rounded-3xl overflow-hidden"
        >
          <div className="relative bg-gradient-to-r from-primary to-accent p-10 text-center text-white">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
            <h2 className="text-3xl font-bold mb-3 relative z-10">
              Ready to transform your career?
            </h2>
            <p className="text-white/80 mb-6 relative z-10">
              Join 12,500+ learners who have already landed their dream jobs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
              <Link href="/courses">
                <Button size="lg" variant="secondary" className="gap-2">
                  Enroll Now <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="https://wa.me/919999999999?text=I want to talk to a counselor" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="gap-2 border-white text-white hover:bg-white/10">
                  <MessageCircle className="w-4 h-4" />
                  Talk to Counselor
                </Button>
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="text-sm text-primary font-medium mb-1">Student Stories</div>
            <h2 className="text-3xl font-bold">What our learners say</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.slice(0, 6).map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-6 border border-border/30"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star
                      key={j}
                      className={`w-4 h-4 ${j < Math.round(t.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">"{t.content}"</p>
                <div className="flex items-center gap-3">
                  {t.imageUrl ? (
                    <img src={t.imageUrl} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                      {t.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}{t.company ? `, ${t.company}` : ""}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Partner Companies */}
      <section className="py-16 border-y border-border/50 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <p className="text-sm text-muted-foreground">Our graduates work at</p>
          </motion.div>
          <div className="flex flex-wrap items-center justify-center gap-8">
            {PARTNERS.map((partner, i) => (
              <motion.div
                key={partner}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="text-lg font-bold text-muted-foreground/60 hover:text-foreground transition-colors cursor-default"
              >
                {partner}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="text-sm text-primary font-medium mb-1">Got Questions?</div>
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="border border-border rounded-xl overflow-hidden"
              >
                <button
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-muted/50 transition-colors"
                  onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                >
                  <span className="font-medium text-sm">{faq.question}</span>
                  <motion.div
                    animate={{ rotate: openFaq === faq.id ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === faq.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 py-4 pt-0 text-sm text-muted-foreground border-t border-border/50">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Footer CTA */}
      <footer className="border-t border-border bg-muted/20 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-2xl font-bold mb-2">
            Skill<span className="text-primary">Hub</span>
          </div>
          <p className="text-muted-foreground text-sm mb-6">
            Empowering careers through industry-ready education
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground mb-6">
            <Link href="/courses"><span className="hover:text-foreground cursor-pointer">Courses</span></Link>
            <Link href="/contact"><span className="hover:text-foreground cursor-pointer">Contact</span></Link>
            <Link href="/admin"><span className="hover:text-foreground cursor-pointer">Admin</span></Link>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2024 SkillHub Training. All rights reserved.
          </p>
        </div>
      </footer>

      <BrochureModal open={brochureOpen} onClose={() => setBrochureOpen(false)} />
    </div>
  );
}
