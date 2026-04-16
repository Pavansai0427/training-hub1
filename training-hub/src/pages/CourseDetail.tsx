import { useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import {
  Star, Clock, BarChart2, Users, Download, ArrowRight,
  CheckCircle, BookOpen, Wrench, Trophy, ChevronLeft, User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCourses, useCreateLead } from "@workspace/api-client-react";
import BrochureModal from "@/components/BrochureModal";
import CourseCard from "@/components/CourseCard";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollForm, setEnrollForm] = useState({ name: "", email: "", phone: "" });
  const { toast } = useToast();
  const createLead = useCreateLead();

  const { data: courses = [], isLoading } = useGetCourses({ published: true });
  const course = courses.find((c) => c.slug === slug);
  const related = courses.filter((c) => c.id !== course?.id && c.category === course?.category).slice(0, 3);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Course not found</h2>
          <Link href="/courses">
            <Button className="mt-4">Back to Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleEnroll = async () => {
    if (!enrollForm.name || !enrollForm.email || !enrollForm.phone) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    try {
      await createLead.mutateAsync({
        ...enrollForm,
        courseId: course.id,
        courseName: course.title,
        type: "enroll",
      });
      toast({ title: "Enrollment request submitted! We'll contact you soon." });
      setEnrollOpen(false);
    } catch {
      toast({ title: "Failed to submit. Try again.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="py-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/courses">
            <span className="hover:text-foreground cursor-pointer flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" />
              Courses
            </span>
          </Link>
          <span>/</span>
          <span className="text-foreground">{course.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {course.category}
                </span>
                <span className="text-xs text-muted-foreground">{course.difficulty}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{course.title}</h1>
              <p className="text-muted-foreground leading-relaxed">{course.shortDescription}</p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <strong className="text-foreground">{course.rating.toFixed(1)}</strong>
                  ({course.reviewCount} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {course.enrollmentCount.toLocaleString()} enrolled
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1">
                  <BarChart2 className="w-4 h-4" />
                  {course.difficulty}
                </span>
              </div>
            </motion.div>

            {/* Course Image */}
            {course.imageUrl && (
              <div className="rounded-2xl overflow-hidden aspect-video">
                <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover" />
              </div>
            )}

            {/* About */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card border border-card-border rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                About this course
              </h2>
              <p className="text-muted-foreground leading-relaxed">{course.description}</p>
            </motion.div>

            {/* Skills */}
            {course.skills.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card border border-card-border rounded-2xl p-6"
              >
                <h2 className="text-xl font-bold mb-4">What you will learn</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {course.skills.map((skill) => (
                    <div key={skill} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Curriculum */}
            {course.curriculum.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-card-border rounded-2xl p-6"
              >
                <h2 className="text-xl font-bold mb-4">Curriculum</h2>
                <div className="space-y-2">
                  {course.curriculum.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-semibold flex-shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Tools */}
            {course.toolsCovered.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-card border border-card-border rounded-2xl p-6"
              >
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-primary" />
                  Tools Covered
                </h2>
                <div className="flex flex-wrap gap-2">
                  {course.toolsCovered.map((tool) => (
                    <span
                      key={tool}
                      className="px-3 py-1.5 bg-muted rounded-lg text-sm font-medium text-muted-foreground"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Instructor */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card border border-card-border rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-4">Your Instructor</h2>
              <div className="flex gap-4">
                {course.instructorImageUrl ? (
                  <img
                    src={course.instructorImageUrl}
                    alt={course.instructorName}
                    className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-8 h-8 text-primary" />
                  </div>
                )}
                <div>
                  <div className="font-semibold">{course.instructorName}</div>
                  <p className="text-sm text-muted-foreground mt-1">{course.instructorBio}</p>
                </div>
              </div>
            </motion.div>

            {/* Placement */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                Placement Assistance
              </h2>
              <p className="text-sm text-muted-foreground">{course.placementInfo}</p>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-card-border rounded-2xl p-6 shadow-xl"
              >
                <div className="space-y-3">
                  <Button className="w-full gap-2 h-12" onClick={() => setEnrollOpen(true)}>
                    Enroll Now <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2 h-12"
                    onClick={() => setBrochureOpen(true)}
                  >
                    <Download className="w-4 h-4" />
                    Download Brochure
                  </Button>
                  <a
                    href="https://wa.me/919999999999?text=I want to know more about the course"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="ghost" className="w-full gap-2 h-10 text-green-500 hover:bg-green-500/10 border border-green-500/20">
                      Talk to Counselor
                    </Button>
                  </a>
                </div>

                <div className="mt-6 pt-6 border-t border-border space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-medium">{course.duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Level</span>
                    <span className="font-medium">{course.difficulty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category</span>
                    <span className="font-medium">{course.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Enrolled</span>
                    <span className="font-medium">{course.enrollmentCount.toLocaleString()}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Related Courses */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Related Courses</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((rc, i) => (
                <CourseCard key={rc.id} course={rc} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      <BrochureModal
        open={brochureOpen}
        onClose={() => setBrochureOpen(false)}
        courseId={course.id}
        courseName={course.title}
        brochureUrl={course.brochureUrl || undefined}
      />

      <Dialog open={enrollOpen} onOpenChange={setEnrollOpen}>
        <DialogContent className="sm:max-w-md glass border-border/30">
          <DialogHeader>
            <DialogTitle>Enroll in {course.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input
                placeholder="Your name"
                value={enrollForm.name}
                onChange={(e) => setEnrollForm({ ...enrollForm, name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={enrollForm.email}
                onChange={(e) => setEnrollForm({ ...enrollForm, email: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input
                placeholder="+91 98765 43210"
                value={enrollForm.phone}
                onChange={(e) => setEnrollForm({ ...enrollForm, phone: e.target.value })}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleEnroll}
              disabled={createLead.isPending}
            >
              {createLead.isPending ? "Submitting..." : "Submit Enrollment Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
