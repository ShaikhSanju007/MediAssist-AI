"use client";
import { useState } from "react";
import { HeartPulse, Search, User, LogOut, Loader2, Activity, FileText, CheckCircle, XCircle } from "lucide-react";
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
      
      // Status ko turant update karo (Page refresh ki zaroorat nahi)
      setPatientData(prev => prev.map(t => 
        t.id === triageId ? { ...t, review_status: action === 'approve' ? 'approved' : action } : t
      ));

    } catch (err: any) {
      toast.error("Review failed");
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
            <p className="text-xs text-gray-400">Doctor Portal</p>
          </div>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-2">
          <button className="w-full flex items-center gap-3 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium">
            <Search className="w-5 h-5" /> Find Patient
          </button>
          <button className="w-full flex items-center gap-3 text-gray-400 hover:bg-gray-800 px-4 py-3 rounded-lg font-medium transition-colors">
            <User className="w-5 h-5" /> Patient Records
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
            <h2 className="text-2xl font-bold text-gray-800">Welcome, Dr. Raj Mehra</h2>
            <p className="text-gray-500">Enter Patient Health ID to view their records</p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700 border-2 border-blue-200">
            DR
          </div>
        </div>

        {/* Search Box */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-w-2xl mb-8">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Patient Health ID (e.g. 0723d76b...)"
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

        {/* Results Section (Tabs + Review Actions) */}
        {searched && patientData.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-4xl overflow-hidden">
            {/* Tabs */}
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

                      {/* Doctor Review Actions */}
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
                <div className="text-center py-12 text-gray-500">
                  <Activity className="w-12 h-12 mx-auto text-blue-500 mb-3" />
                  <p>Full AI Triage History will appear here.</p>
                </div>
              )}

              {activeTab === "reports" && (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto text-blue-500 mb-3" />
                  <p>Patient Medical Reports will appear here.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}