import { motion } from "framer-motion";
import { Users, Download, Eye, BookOpen, TrendingUp } from "lucide-react";
import { useGetAdminStats } from "@workspace/api-client-react";
import AdminLayout from "./AdminLayout";

function StatCard({ label, value, icon: Icon, color }: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-card-border rounded-2xl p-6"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold">{typeof value === "number" ? value.toLocaleString() : value}</div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats();

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Overview of your training hub</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-2xl p-6 animate-pulse h-28" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              label="Total Leads"
              value={stats?.totalLeads ?? 0}
              icon={Users}
              color="bg-primary/10 text-primary"
            />
            <StatCard
              label="Brochure Downloads"
              value={stats?.totalDownloads ?? 0}
              icon={Download}
              color="bg-accent/10 text-accent"
            />
            <StatCard
              label="Course Views"
              value={stats?.totalCourseViews ?? 0}
              icon={Eye}
              color="bg-green-500/10 text-green-500"
            />
            <StatCard
              label="Published Courses"
              value={`${stats?.publishedCourses ?? 0}/${stats?.totalCourses ?? 0}`}
              icon={BookOpen}
              color="bg-orange-500/10 text-orange-500"
            />
          </div>
        )}

        {/* Lead Type Breakdown */}
        {stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card border border-card-border rounded-2xl p-6">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Leads by Type
              </h2>
              <div className="space-y-3">
                {[
                  { label: "Brochure Downloads", count: stats.leadsByType.brochure, color: "bg-primary" },
                  { label: "Contact Inquiries", count: stats.leadsByType.contact, color: "bg-accent" },
                  { label: "Enrollment Requests", count: stats.leadsByType.enroll, color: "bg-green-500" },
                ].map(({ label, count, color }) => {
                  const total = stats.totalLeads || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ delay: 0.3, duration: 0.6 }}
                          className={`h-full rounded-full ${color}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Leads */}
            <div className="bg-card border border-card-border rounded-2xl p-6">
              <h2 className="font-semibold mb-4">Recent Leads</h2>
              {stats.recentLeads.length === 0 ? (
                <p className="text-muted-foreground text-sm">No leads yet</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentLeads.slice(0, 5).map((lead) => (
                    <div key={lead.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm flex-shrink-0">
                        {lead.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">{lead.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{lead.email}</div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                        lead.type === "brochure" ? "bg-primary/10 text-primary" :
                        lead.type === "enroll" ? "bg-green-500/10 text-green-500" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {lead.type}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
