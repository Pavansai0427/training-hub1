import { motion } from "framer-motion";
import { Link } from "wouter";
import { Star, Clock, BarChart2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Course {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  category: string;
  difficulty: string;
  duration: string;
  rating: number;
  reviewCount: number;
  imageUrl?: string | null;
  enrollmentCount: number;
}

const categoryColors: Record<string, string> = {
  Tech: "bg-primary/10 text-primary border-primary/20",
  Marketing: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  HR: "bg-green-500/10 text-green-400 border-green-500/20",
};

const difficultyColors: Record<string, string> = {
  Beginner: "bg-green-500/10 text-green-400",
  Intermediate: "bg-yellow-500/10 text-yellow-400",
  Advanced: "bg-red-500/10 text-red-400",
};

export default function CourseCard({ course, index = 0 }: { course: Course; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link href={`/courses/${course.slug}`}>
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden cursor-pointer hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 h-full flex flex-col">
          <div className="relative overflow-hidden bg-muted aspect-video">
            {course.imageUrl ? (
              <img
                src={course.imageUrl}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                <div className="text-6xl font-bold opacity-20">
                  {course.title.charAt(0)}
                </div>
              </div>
            )}
            <div className="absolute top-3 left-3">
              <span className={`text-xs font-medium px-2 py-1 rounded-full border ${categoryColors[course.category] || "bg-muted text-muted-foreground border-border"}`}>
                {course.category}
              </span>
            </div>
          </div>

          <div className="p-5 flex flex-col flex-1">
            <h3 className="font-semibold text-foreground mb-1.5 line-clamp-1 group-hover:text-primary transition-colors">
              {course.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 flex-1 mb-3">
              {course.shortDescription}
            </p>

            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {course.duration}
              </span>
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${difficultyColors[course.difficulty] || "bg-muted"}`}>
                <BarChart2 className="w-3 h-3" />
                {course.difficulty}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {course.enrollmentCount.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-1 pt-3 border-t border-border/50">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-semibold text-yellow-400">{course.rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">({course.reviewCount} reviews)</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
