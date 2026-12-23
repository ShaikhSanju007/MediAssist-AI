"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { HeartPulse, Search, User, LogOut, FileText, Activity } from "lucide-react";
import { Toaster, toast } from "sonner";
import { api } from "@/lib/api";

export default function PatientRecordsPage() {
  const router = useRouter();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllRecords();
  }, []);

  const fetchAllRecords = async () => {
    try {
      const res = await api.get("/doctor/triages");
      setRecords(res.data);
    } catch (err: any) {
      toast.error("Failed to load records");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("mediassist_token");
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      <Toaster position="top-center" />
      
      {/* Sidebar */}
      <div className="w-64 bg-gradient-to-b from-[#081221] via-[#0a192f] to-[#040a14] text-white flex flex-col min-h-screen shadow-2xl z-20 border-r border-sky-900/30 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-sky-500/10 blur-3xl rounded-full"></div>
        
        <div className="p-6 flex items-center gap-3 border-b border-sky-500/20 relative z-10">
          <div className="bg-gradient-to-br from-sky-400 to-blue-600 p-2 rounded-xl shadow-lg shadow-sky-500/30">
            <HeartPulse className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg leading-tight tracking-wide text-white">MediAssist AI</h1>
            <p className="text-xs text-sky-400/80 font-medium tracking-wider uppercase">Doctor Portal</p>
          </div>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-3 relative z-10">
          <button 
            onClick={() => router.push("/doctor")}
            className="w-full flex items-center gap-3 text-sky-100/70 hover:text-white hover:bg-white/5 px-4 py-3 rounded-xl font-medium transition-all border border-transparent hover:border-sky-500/20"
          >
            <Search className="w-5 h-5" /> Find Patient
          </button>
          <button 
            onClick={() => router.push("/doctor/records")}
            className="w-full flex items-center gap-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white px-4 py-3 rounded-xl font-bold shadow-lg shadow-sky-500/30 border border-sky-400/30 transform hover:scale-[1.02] transition-all"
          >
            <User className="w-5 h-5" /> Patient Records
          </button>
        </div>

        <div className="p-4 border-t border-sky-500/20 relative z-10">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 px-4 py-3 rounded-xl font-bold transition-all border border-transparent hover:border-red-500/20">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">All Patient Records</h2>
        <p className="text-gray-500 mb-8">All triages from all patients</p>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading records...</div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 text-gray-500">
            No records found.
          </div>
        ) : (
          <div className="space-y-4">
            {records.map((r) => (
              <div key={r.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      r.triage_level === 'emergency' ? 'bg-red-100 text-red-700' :
                      r.triage_level === 'urgent' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {r.triage_level.toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`text-sm font-semibold ${
                    r.review_status === 'pending' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {r.review_status.toUpperCase()}
                  </span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">{r.symptoms}</h4>
                <p className="text-sm text-gray-500">
                  Conditions: {r.possible_conditions.join(", ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}