"use client";
import { useState } from "react";
import { HeartPulse, Search, User, LogOut, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { api } from "@/lib/api";

export default function DoctorDashboard() {
  const router = useRouter();
  const [healthId, setHealthId] = useState("");
  const [loading, setLoading] = useState(false);
  const [patientData, setPatientData] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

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
      if (res.data.length === 0) {
        toast.info("No triage records found for this patient.");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Patient not found or error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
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
            <h2 className="text-2xl font-bold text-gray-800">Welcome, Doctor</h2>
            <p className="text-gray-500">Enter Patient Health ID to view their records</p>
          </div>
          <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center font-bold text-blue-700">
            DR
          </div>
        </div>

        {/* Search Box */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl mb-8">
          <div className="flex flex-col items-center justify-center text-center mb-6">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Patient Lookup</h3>
            <p className="text-gray-500 mt-1">Enter the 6-digit Health ID provided by the patient</p>
          </div>

          <div className="flex gap-4">
            <input
              type="text"
              placeholder="e.g. 482917"
              value={healthId}
              onChange={(e) => setHealthId(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              onClick={handleSearch}
              disabled={loading}
              className="bg-[#0a192f] hover:bg-blue-900 text-white px-8 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Search"}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {searched && (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-4xl">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Patient Triage History</h3>
            
            {patientData.length === 0 && !loading && (
              <p className="text-gray-500">No records found.</p>
            )}

            <div className="space-y-4">
              {patientData.map((triage) => (
                <div key={triage.id} className="p-4 border rounded-xl flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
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
                    <p className="font-medium text-gray-800">{triage.symptoms}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Conditions: {triage.possible_conditions.join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-semibold ${
                      triage.review_status === 'pending' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {triage.review_status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}