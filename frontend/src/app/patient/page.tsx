"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { toast, Toaster } from "sonner";
import { HeartPulse, LogOut, Activity, PlusCircle, Clock, ShieldCheck } from "lucide-react";

export default function PatientDashboard() {
  const router = useRouter();
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchHistory();
  }, []);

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

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      <Toaster position="top-center" />
      
      {/* Sidebar */}
      <div className="w-64 bg-[#0a192f] text-white flex flex-col min-h-screen">
        <div className="p-6 flex items-center gap-3 border-b border-gray-700">
          <HeartPulse className="text-blue-400 w-8 h-8" />
          <div>
            <h1 className="font-bold text-lg leading-tight">MediAssist AI</h1>
            <p className="text-xs text-gray-400">Patient Portal</p>
          </div>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-2">
          <button className="w-full flex items-center gap-3 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium">
            <Activity className="w-5 h-5" /> Symptom Checker
          </button>
          <button className="w-full flex items-center gap-3 text-gray-400 hover:bg-gray-800 px-4 py-3 rounded-lg font-medium transition-colors">
            <Clock className="w-5 h-5" /> My History
          </button>
        </div>

        <div className="p-4 border-t border-gray-700">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 text-red-400 hover:bg-gray-800 px-4 py-3 rounded-lg font-medium transition-colors">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Welcome back!</h2>
            <p className="text-gray-500">How are you feeling today?</p>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center font-bold text-green-700 border-2 border-green-200">
            PT
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side: Symptom Input */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-600" /> New Symptom Check
              </h3>
              <form onSubmit={handleSubmit}>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe your symptoms here..."
                  className="w-full h-32 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-4 text-gray-900 bg-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50"
                >
                  {loading ? "Analyzing..." : "Analyze with AI"}
                </button>
              </form>
              <p className="text-xs text-gray-400 mt-4 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Reviewed by a doctor afterwards
              </p>
            </div>
          </div>

          {/* Right Side: History */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Your Triage History</h3>
            <div className="space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 text-gray-500">
                  No previous records found.
                </div>
              ) : (
                history.map((triage) => (
                  <div key={triage.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                          triage.triage_level === 'emergency' ? 'bg-red-100 text-red-700' :
                          triage.triage_level === 'urgent' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {triage.triage_level.toUpperCase()}
                        </span>
                        <span className="text-sm text-gray-500">{new Date(triage.created_at).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-sm font-semibold ${triage.review_status === 'pending' ? 'text-yellow-600' : 'text-green-600'}`}>
                        {triage.review_status === 'pending' ? 'Pending Doctor Review' : 'Reviewed by Doctor'}
                      </span>
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-3">{triage.symptoms}</h4>
                    <div className="bg-gray-50 p-4 rounded-xl text-sm">
                      <p className="text-gray-600 mb-2"><strong className="text-gray-800">AI Suggestion:</strong> {triage.next_steps.join(", ")}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}