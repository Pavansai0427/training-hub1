import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetCourses, useCreateCourse, useUpdateCourse } from "@workspace/api-client-react";
import { getGetCoursesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "./AdminLayout";

const CATEGORIES = ["Tech", "Marketing", "HR"];
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

export default function AdminCourseForm() {
  const { id } = useParams<{ id?: string }>();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEdit = !!id;

  const { data: courses = [] } = useGetCourses();
  const existing = isEdit ? courses.find((c) => c.id === Number(id)) : undefined;

  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();

  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    shortDescription: "",
    category: "Tech",
    difficulty: "Beginner",
    duration: "",
    imageUrl: "",
    brochureUrl: "",
    instructorName: "",
    instructorBio: "",
    placementInfo: "",
    isPublished: true,
    isTrending: false,
  });

  const [curriculum, setCurriculum] = useState<string[]>([""]);
  const [tools, setTools] = useState<string[]>([""]);
  const [skills, setSkills] = useState<string[]>([""]);

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title,
        slug: existing.slug,
        description: existing.description,
        shortDescription: existing.shortDescription,
        category: existing.category,
        difficulty: existing.difficulty,
        duration: existing.duration,
        imageUrl: existing.imageUrl || "",
        brochureUrl: existing.brochureUrl || "",
        instructorName: existing.instructorName,
        instructorBio: existing.instructorBio,
        placementInfo: existing.placementInfo,
        isPublished: existing.isPublished,
        isTrending: existing.isTrending,
      });
      setCurriculum(existing.curriculum.length > 0 ? existing.curriculum : [""]);
      setTools(existing.toolsCovered.length > 0 ? existing.toolsCovered : [""]);
      setSkills(existing.skills.length > 0 ? existing.skills : [""]);
    }
  }, [existing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      curriculum: curriculum.filter(Boolean),
      toolsCovered: tools.filter(Boolean),
      skills: skills.filter(Boolean),
    };

    try {
      if (isEdit && id) {
        await updateCourse.mutateAsync({ id: Number(id), ...payload });
        toast({ title: "Course updated" });
      } else {
        await createCourse.mutateAsync(payload);
        toast({ title: "Course created" });
      }
      queryClient.invalidateQueries({ queryKey: getGetCoursesQueryKey() });
      navigate("/admin/courses");
    } catch {
      toast({ title: "Failed to save course", variant: "destructive" });
    }
  };

  const updateList = (setter: React.Dispatch<React.SetStateAction<string[]>>, idx: number, value: string) => {
    setter((prev) => prev.map((v, i) => (i === idx ? value : v)));
  };

  const addToList = (setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter((prev) => [...prev, ""]);
  };

  const removeFromList = (setter: React.Dispatch<React.SetStateAction<string[]>>, idx: number) => {
    setter((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate("/admin/courses")}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Courses
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="font-semibold">{isEdit ? "Edit Course" : "New Course"}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-card border border-card-border rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold">Basic Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <Label>Title *</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    const slug = title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
                    setForm({ ...form, title, slug });
                  }}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Difficulty</Label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                >
                  {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Duration</Label>
                <Input
                  placeholder="e.g. 4 months"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Image URL</Label>
                <Input
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Brochure URL (PDF)</Label>
                <Input
                  placeholder="https://..."
                  value={form.brochureUrl}
                  onChange={(e) => setForm({ ...form, brochureUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Short Description *</Label>
                <Textarea
                  required
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Full Description *</Label>
                <Textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="rounded"
                />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isTrending}
                  onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                  className="rounded"
                />
                Trending
              </label>
            </div>
          </div>

          {/* Instructor */}
          <div className="bg-card border border-card-border rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold">Instructor</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Name *</Label>
                <Input required value={form.instructorName} onChange={(e) => setForm({ ...form, instructorName: e.target.value })} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Bio *</Label>
                <Textarea required rows={2} value={form.instructorBio} onChange={(e) => setForm({ ...form, instructorBio: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Placement Info</Label>
                <Textarea rows={2} value={form.placementInfo} onChange={(e) => setForm({ ...form, placementInfo: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Lists */}
          {[
            { label: "Curriculum", state: curriculum, setter: setCurriculum, placeholder: "Module or topic name" },
            { label: "Tools Covered", state: tools, setter: setTools, placeholder: "Tool name" },
            { label: "Skills", state: skills, setter: setSkills, placeholder: "Skill students will learn" },
          ].map(({ label, state, setter, placeholder }) => (
            <div key={label} className="bg-card border border-card-border rounded-2xl p-6 space-y-3">
              <h2 className="font-semibold">{label}</h2>
              {state.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    placeholder={placeholder}
                    value={item}
                    onChange={(e) => updateList(setter, idx, e.target.value)}
                  />
                  {state.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFromList(setter, idx)}
                      className="p-2 text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addToList(setter)}
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                <Plus className="w-3 h-3" />
                Add {label.slice(0, -1)}
              </button>
            </div>
          ))}

          <div className="flex gap-3">
            <Button type="submit" disabled={createCourse.isPending || updateCourse.isPending}>
              {createCourse.isPending || updateCourse.isPending ? "Saving..." : isEdit ? "Update Course" : "Create Course"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/admin/courses")}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
