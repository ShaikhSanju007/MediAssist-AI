"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { toast, Toaster } from "sonner";
import { 
  HeartPulse, LogOut, Activity, PlusCircle, ShieldCheck, 
  Calendar, FileText, Upload, Stethoscope, Copy, CheckCircle2, ChevronRight
} from "lucide-react";

export default function PatientDashboard() {
  const router = useRouter();
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [healthId, setHealthId] = useState("482917");
  const [userName, setUserName] = useState("Zara");

  useEffect(() => {
    fetchHistory();
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await api.get("/auth/me");
      if (res.data.health_id) setHealthId(res.data.health_id);
      if (res.data.full_name) setUserName(res.data.full_name.split(" ")[0]);
    } catch (err) {
      console.error("Failed to fetch profile");
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get("/triage/my");
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch history");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("mediassist_token");
    router.push("/login");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (symptoms.length < 5) return toast.error("Please describe symptoms in more detail.");
    
    setLoading(true);
    try {
      await api.post("/triage", {
        symptoms: symptoms,
        duration_days: 1, 
        severity: "moderate" 
      });
      toast.success("AI Triage completed!");
      setSymptoms("");
      fetchHistory(); 
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to analyze symptoms.");
    } finally {
      setLoading(false);
    }
  };

  const copyHealthId = () => {
    navigator.clipboard.writeText(healthId);
    toast.success("Health ID Copied!");
  };

  const handleCheckSymptoms = () => {
    const el = document.querySelector("textarea");
    if (el) {
      el.focus();
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="min-h-screen bg-[#e8f1f8] flex font-sans text-gray-800">
      <Toaster position="top-center" />
      
      {/* Left Sidebar */}
      <div className="w-64 bg-gradient-to-b from-[#081221] via-[#0a192f] to-[#040a14] text-white flex flex-col min-h-screen shadow-2xl shadow-black/50 z-20 border-r border-sky-900/30 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-sky-500/10 blur-3xl rounded-full"></div>
        
        {/* Logo */}
        <div className="p-6 flex items-center gap-3 border-b border-sky-500/20 relative z-10">
          <div className="bg-gradient-to-br from-sky-400 to-blue-600 p-2 rounded-xl shadow-lg shadow-sky-500/30">
            <HeartPulse className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg leading-tight tracking-wide text-white">MediAssist AI</h1>
            <p className="text-xs text-sky-400/80 font-medium tracking-wider uppercase">Patient Portal</p>
          </div>
        </div>
        
        {/* Navigation */}
        <div className="flex-1 py-6 px-4 space-y-3 relative z-10">
          <button 
            onClick={() => router.push("/patient")}
            className="w-full flex items-center gap-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white px-4 py-3 rounded-xl font-bold shadow-lg shadow-sky-500/30 border border-sky-400/30 transform hover:scale-[1.02] transition-all"
          >
            <Activity className="w-5 h-5" /> Dashboard
          </button>
          
          <button 
            onClick={() => router.push("/patient/health")}
            className="w-full flex items-center gap-3 text-sky-100/70 hover:text-white hover:bg-white/5 px-4 py-3 rounded-xl font-medium transition-all border border-transparent hover:border-sky-500/20"
          >
            <Stethoscope className="w-5 h-5" /> My Health
          </button>
          
          <button 
            onClick={() => router.push("/patient/reports")}
            className="w-full flex items-center gap-3 text-sky-100/70 hover:text-white hover:bg-white/5 px-4 py-3 rounded-xl font-medium transition-all border border-transparent hover:border-sky-500/20"
          >
            <FileText className="w-5 h-5" /> Reports
          </button>
          
          <button 
            onClick={() => router.push("/patient/appointments")}
            className="w-full flex items-center gap-3 text-sky-100/70 hover:text-white hover:bg-white/5 px-4 py-3 rounded-xl font-medium transition-all border border-transparent hover:border-sky-500/20"
          >
            <Calendar className="w-5 h-5" /> Appointments
          </button>
        </div>

        {/* Bottom Logout */}
        <div className="p-4 border-t border-sky-500/20 relative z-10">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 px-4 py-3 rounded-xl font-bold transition-all border border-transparent hover:border-red-500/20">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-800 via-cyan-800 to-sky-900 rounded-3xl p-8 text-white flex justify-between items-center mb-8 shadow-xl shadow-cyan-900/20 relative overflow-hidden">
          <div className="z-10">
            <h2 className="text-3xl font-extrabold mb-2 tracking-tight">Welcome back, {userName}! 👋</h2>
            <p className="text-cyan-200 text-lg">Take control of your health with MediAssist AI</p>
          </div>
          <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12 transform"></div>
        </div>

        {/* Top 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Health ID Card */}
          <div className="bg-gradient-to-br from-teal-600 via-emerald-700 to-teal-900 p-6 rounded-3xl text-white shadow-lg shadow-teal-900/30 relative border border-teal-500/30">
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="w-6 h-6 text-teal-200" />
              <h3 className="font-medium text-teal-100">Your Patient Health ID</h3>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-4xl font-extrabold tracking-wider">{healthId}</span>
              <button onClick={copyHealthId} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition backdrop-blur-sm">
                <Copy className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-teal-200/80 mt-4 font-medium">Permanent • Unique • Non-Expiring</p>
          </div>

          {/* Health Score Card */}
          <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50 flex flex-col items-center justify-center">
            <h3 className="font-bold text-gray-800 mb-4">Health Overview</h3>
            <div className="relative w-24 h-24 flex items-center justify-center rounded-full border-[8px] border-emerald-500 shadow-inner bg-emerald-50/30">
              <span className="text-2xl font-extrabold text-emerald-800">85%</span>
            </div>
            <p className="text-sm text-gray-600 mt-3 font-bold">Health Score</p>
            <div className="mt-3 space-y-1 text-xs text-gray-600 font-medium">
              <p className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600"/> Vitals Normal</p>
              <p className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600"/> No Critical Alerts</p>
            </div>
          </div>

          {/* Next Appointment Card */}
          <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2 text-sky-700">
              <Calendar className="w-6 h-6" />
              <h3 className="font-bold">Next Appointment</h3>
            </div>
            <p className="text-2xl font-extrabold text-gray-800">15 Apr 2025</p>
            <p className="text-sky-700 font-bold">10:30 AM</p>
            <button 
              onClick={() => router.push("/patient/appointments")}
              className="mt-4 text-sm text-sky-700 font-bold flex items-center gap-1 hover:underline cursor-pointer"
            >
              View Details <ChevronRight className="w-4 h-4"/>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <h3 className="text-xl font-extrabold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <button 
            onClick={handleCheckSymptoms}
            className="bg-sky-100 hover:bg-sky-200 p-6 rounded-2xl flex flex-col items-center justify-center gap-3 transition border border-sky-300 shadow-sm cursor-pointer"
          >
            <Stethoscope className="w-8 h-8 text-sky-800" />
            <span className="font-bold text-sky-900 text-sm">Check Symptoms with AI</span>
          </button>
          <button 
            onClick={() => router.push("/patient/health")}
            className="bg-teal-100 hover:bg-teal-200 p-6 rounded-2xl flex flex-col items-center justify-center gap-3 transition border border-teal-300 shadow-sm cursor-pointer"
          >
            <Activity className="w-8 h-8 text-teal-800" />
            <span className="font-bold text-teal-900 text-sm">View Medical History</span>
          </button>
          <button 
            onClick={() => router.push("/patient/reports")}
            className="bg-indigo-100 hover:bg-indigo-200 p-6 rounded-2xl flex flex-col items-center justify-center gap-3 transition border border-indigo-300 shadow-sm cursor-pointer"
          >
            <Upload className="w-8 h-8 text-indigo-800" />
            <span className="font-bold text-indigo-900 text-sm">Upload Reports</span>
          </button>
          <button 
            onClick={() => router.push("/patient/appointments")}
            className="bg-blue-100 hover:bg-blue-200 p-6 rounded-2xl flex flex-col items-center justify-center gap-3 transition border border-blue-300 shadow-sm cursor-pointer"
          >
            <Calendar className="w-8 h-8 text-blue-800" />
            <span className="font-bold text-blue-900 text-sm">Book Appointment</span>
          </button>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-md border border-blue-50">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-sky-700" /> New Symptom Check
            </h3>
            <form onSubmit={handleSubmit}>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe your symptoms here..."
                className="w-full h-32 p-4 bg-blue-50/50 border border-blue-200 rounded-2xl focus:ring-2 focus:ring-sky-600 outline-none resize-none mb-4 text-gray-900 font-medium"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-700 hover:to-blue-800 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-sky-900/20"
              >
                {loading ? "Analyzing..." : "Analyze with AI"}
              </button>
            </form>
            <p className="text-xs text-gray-500 mt-4 text-center flex items-center justify-center gap-1 font-medium">
              <ShieldCheck className="w-4 h-4 text-sky-700" /> Reviewed by a doctor afterwards
            </p>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50 h-full">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Your Triage History</h3>
              <div className="space-y-4">
                {history.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 font-medium">No previous records found.</div>
                ) : (
                  history.map((triage) => (
                    <div key={triage.id} className="p-5 border border-blue-100 rounded-2xl hover:shadow-lg transition bg-blue-50/30">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 text-xs font-extrabold rounded-full ${
                            triage.triage_level === 'emergency' ? 'bg-red-200 text-red-900' :
                            triage.triage_level === 'urgent' ? 'bg-yellow-200 text-yellow-900' :
                            'bg-emerald-200 text-emerald-900'
                          }`}>
                            {triage.triage_level.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-600 font-medium">{new Date(triage.created_at).toLocaleDateString()}</span>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          triage.review_status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {triage.review_status === 'pending' ? 'Pending Doctor Review' : `Reviewed (${triage.review_status})`}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-900 mb-3 text-lg">{triage.symptoms}</h4>
                      <div className="bg-white p-4 rounded-xl text-sm border border-blue-100 shadow-sm">
                        <p className="text-gray-700"><strong className="text-sky-900">AI Suggestion:</strong> {triage.next_steps.join(", ")}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}