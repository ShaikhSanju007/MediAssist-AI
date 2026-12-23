"use client";
import { useState } from "react";
import { HeartPulse, Search, User, LogOut, Loader2, Activity, FileText, CheckCircle, XCircle, Bell, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { api } from "@/lib/api";

export default function DoctorDashboard() {
  const router = useRouter();
  const [healthId, setHealthId] = useState("");
  const [loading, setLoading] = useState(false);
  const [patientData, setPatientData] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = () => {
    localStorage.removeItem("mediassist_token");
    router.push("/login");
  };

  const handleSearch = async () => {
    if (!healthId) return toast.error("Please enter a Health ID");
    setLoading(true);
    setSearched(true);
    setPatientData([]);
    
    try {
      const res = await api.get(`/doctor/patient/${healthId}/triages`);
      setPatientData(res.data);
      if (res.data.length === 0) toast.info("No records found.");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Patient not found");
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (triageId: string, action: string) => {
    try {
      await api.post(`/doctor/review/${triageId}`, {
        action: action,
        doctor_notes: `Doctor performed ${action} action.`,
      });
      toast.success(`Triage marked as ${action}!`);
      
      setPatientData(prev => prev.map(t => 
        t.id === triageId ? { ...t, review_status: action === 'approve' ? 'approved' : action } : t
      ));
    } catch (err: any) {
      toast.error("Review failed");
    }
  };

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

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

        {/* Doctor Profile */}
        <div className="p-6 flex flex-col items-center border-b border-sky-500/20 relative z-10">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-3 ring-4 ring-sky-500/20">
            DR
          </div>
          <h2 className="font-bold text-white">Dr. Raj Mehra</h2>
          <p className="text-xs text-sky-400/80">MBBS, FCPS, MD(Medicine)</p>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-3 relative z-10">
          <button 
            onClick={() => router.push("/doctor")}
            className="w-full flex items-center gap-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white px-4 py-3 rounded-xl font-bold shadow-lg shadow-sky-500/30 border border-sky-400/30 transform hover:scale-[1.02] transition-all"
          >
            <Search className="w-5 h-5" /> Find Patient
          </button>
          <button 
            onClick={() => router.push("/doctor/records")}
            className="w-full flex items-center gap-3 text-sky-100/70 hover:text-white hover:bg-white/5 px-4 py-3 rounded-xl font-medium transition-all border border-transparent hover:border-sky-500/20"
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
      <div className="flex-1 p-8">
        {/* Top Header with Date & Notifications */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Welcome, Dr. Raj Mehra</h2>
            <p className="text-gray-500">Enter Patient Health ID to view their records</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
              <Calendar className="w-4 h-4 text-sky-600" />
              <span className="text-sm font-semibold text-gray-700">{today}</span>
            </div>
            <button className="relative p-2 bg-white rounded-xl shadow-sm border border-gray-100 hover:bg-gray-50 transition">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700 border-2 border-blue-200">
              DR
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-sky-500 to-blue-600 text-white p-5 rounded-2xl shadow-lg shadow-sky-500/20">
            <div className="text-3xl font-extrabold">{patientData.length || 0}</div>
            <div className="text-sm mt-1 opacity-90 font-medium">Active Cases</div>
          </div>
          <div className="bg-gradient-to-br from-red-500 to-red-700 text-white p-5 rounded-2xl shadow-lg shadow-red-500/20">
            <div className="text-3xl font-extrabold">
              {patientData.filter((p: any) => p.triage_level === "emergency").length}
            </div>
            <div className="text-sm mt-1 opacity-90 font-medium">Emergency</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white p-5 rounded-2xl shadow-lg shadow-yellow-500/20">
            <div className="text-3xl font-extrabold">
              {patientData.filter((p: any) => p.triage_level === "urgent").length}
            </div>
            <div className="text-sm mt-1 opacity-90 font-medium">Urgent</div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-green-700 text-white p-5 rounded-2xl shadow-lg shadow-emerald-500/20">
            <div className="text-3xl font-extrabold">
              {patientData.filter((p: any) => p.review_status !== "pending").length}
            </div>
            <div className="text-sm mt-1 opacity-90 font-medium">Reviewed</div>
          </div>
        </div>
        
        {/* Search Box */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-w-2xl mb-8">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Patient Health ID (e.g. 123456)"
                value={healthId}
                onChange={(e) => setHealthId(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white text-gray-900 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <button 
              onClick={handleSearch}
              disabled={loading}
              className="bg-[#0a192f] hover:bg-blue-900 text-white px-8 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Search"}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {searched && patientData.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-4xl overflow-hidden">
            <div className="flex border-b border-gray-200 bg-gray-50">
              {["Overview", "AI Triage", "Reports"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-6 py-4 font-medium text-sm transition-colors ${
                    activeTab === tab.toLowerCase() 
                      ? "border-b-2 border-blue-600 text-blue-600 bg-white" 
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-8">
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-gray-800">Latest Triage Result</h3>
                  {patientData.slice(0, 1).map((triage) => (
                    <div key={triage.id} className="p-6 border border-gray-200 rounded-xl">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                            triage.triage_level === 'emergency' ? 'bg-red-100 text-red-700' :
                            triage.triage_level === 'urgent' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {triage.triage_level.toUpperCase()}
                          </span>
                          <h4 className="text-xl font-bold mt-2 text-gray-900">{triage.symptoms}</h4>
                          <p className="text-gray-500 text-sm mt-1">Date: {new Date(triage.created_at).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <span className={`text-sm font-bold ${triage.review_status === 'pending' ? 'text-yellow-600' : 'text-green-600'}`}>
                            Status: {triage.review_status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-sm font-semibold text-gray-700 mb-2">Possible Conditions</p>
                          <ul className="list-disc list-inside text-sm text-gray-600">
                            {triage.possible_conditions.map((c: string, i: number) => <li key={i}>{c}</li>)}
                          </ul>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-sm font-semibold text-gray-700 mb-2">Next Steps</p>
                          <ul className="list-disc list-inside text-sm text-gray-600">
                            {triage.next_steps.map((s: string, i: number) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      </div>

                      {triage.review_status === 'pending' && (
                        <div className="mt-6 pt-6 border-t border-gray-100">
                          <p className="text-sm font-semibold text-gray-700 mb-3">AI Review Actions</p>
                          <div className="flex gap-3">
                            <button onClick={() => handleReview(triage.id, "approve")} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
                              <CheckCircle className="w-4 h-4" /> Approve
                            </button>
                            <button onClick={() => handleReview(triage.id, "edit")} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
                              <FileText className="w-4 h-4" /> Edit
                            </button>
                            <button onClick={() => handleReview(triage.id, "better_suggestion")} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
                              <Activity className="w-4 h-4" /> Suggest
                            </button>
                            <button onClick={() => handleReview(triage.id, "reject_escalate")} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
                              <XCircle className="w-4 h-4" /> Escalate
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "ai triage" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-800">Full Triage History</h3>
                  {patientData.map((triage, idx) => (
                    <div key={triage.id} className="p-5 border border-gray-200 rounded-xl bg-gray-50/50">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-gray-400">#{idx + 1}</span>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                            triage.triage_level === 'emergency' ? 'bg-red-100 text-red-700' :
                            triage.triage_level === 'urgent' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {triage.triage_level.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(triage.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          triage.review_status === 'pending' ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600'
                        }`}>
                          {triage.review_status.toUpperCase()}
                        </span>
                      </div>
                      <h4 className="font-semibold text-gray-800 mb-2">{triage.symptoms}</h4>
                      <p className="text-sm text-gray-500">
                        Conditions: {triage.possible_conditions.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "reports" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-800">Patient Medical Reports</h3>
                  <div className="p-5 border border-gray-200 rounded-xl flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="bg-sky-100 p-3 rounded-xl">
                        <FileText className="w-6 h-6 text-sky-700" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">Blood Test Report</h4>
                        <p className="text-sm text-gray-500">05 Jan 2025</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">Normal</span>
                  </div>

                  <div className="p-5 border border-gray-200 rounded-xl flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="bg-teal-100 p-3 rounded-xl">
                        <FileText className="w-6 h-6 text-teal-700" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">General Checkup</h4>
                        <p className="text-sm text-gray-500">12 Dec 2024</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">Normal</span>
                  </div>

                  <div className="p-5 border border-gray-200 rounded-xl flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="bg-orange-100 p-3 rounded-xl">
                        <FileText className="w-6 h-6 text-orange-700" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">Fever & Cold</h4>
                        <p className="text-sm text-gray-500">10 Mar 2025</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Treated</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}