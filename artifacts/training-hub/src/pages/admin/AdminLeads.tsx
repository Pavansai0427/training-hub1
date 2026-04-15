import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetLeads } from "@workspace/api-client-react";
import AdminLayout from "./AdminLayout";

export default function AdminLeads() {
  const { data: leads = [], isLoading } = useGetLeads();
  const [filterType, setFilterType] = useState("all");

  const filtered = filterType === "all" ? leads : leads.filter((l) => l.type === filterType);

  const exportCsv = () => {
    const headers = ["ID", "Name", "Email", "Phone", "Type", "Course", "Verified", "Date"];
    const rows = filtered.map((l) => [
      l.id, l.name, l.email, l.phone, l.type, l.courseName || "", l.isVerified, l.createdAt
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads.csv";
    a.click();
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Leads</h1>
            <p className="text-muted-foreground text-sm">{filtered.length} leads</p>
          </div>
          <Button onClick={exportCsv} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {["all", "brochure", "contact", "enroll"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                filterType === type
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl h-16 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Name</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Contact</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Course</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Verified</th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead, i) => (
                  <motion.tr
                    key={lead.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm">{lead.name}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm">{lead.email}</div>
                      <div className="text-xs text-muted-foreground">{lead.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                        lead.type === "brochure" ? "bg-primary/10 text-primary" :
                        lead.type === "enroll" ? "bg-green-500/10 text-green-500" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {lead.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {lead.courseName || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs ${lead.isVerified ? "text-green-500" : "text-muted-foreground"}`}>
                        {lead.isVerified ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </motion.tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground text-sm">
                      No leads found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
