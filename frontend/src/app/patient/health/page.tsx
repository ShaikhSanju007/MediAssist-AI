"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft, HeartPulse, Activity, Thermometer, Droplet } from "lucide-react";
import { Toaster } from "sonner";

export default function PatientHealthPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#e8f1f8] p-8 font-sans">
      <Toaster position="top-center" />
      <button 
        onClick={() => router.push("/patient")}
        className="flex items-center gap-2 text-sky-700 font-bold mb-6 hover:underline"
      >
        <ArrowLeft className="w-5 h-5" /> Back to Dashboard
      </button>

      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">My Health</h1>
      <p className="text-gray-600 mb-8">Your health metrics and vitals at a glance</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50">
          <div className="flex items-center gap-3 mb-4">
            <HeartPulse className="w-8 h-8 text-red-500" />
            <h3 className="font-bold text-gray-800">Heart Rate</h3>
          </div>
          <p className="text-4xl font-extrabold text-red-600">72 <span className="text-lg text-gray-500">bpm</span></p>
          <p className="text-xs text-gray-500 mt-2">Normal range: 60-100 bpm</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="w-8 h-8 text-blue-500" />
            <h3 className="font-bold text-gray-800">Blood Pressure</h3>
          </div>
          <p className="text-4xl font-extrabold text-blue-600">118/76</p>
          <p className="text-xs text-gray-500 mt-2">Normal: &lt; 120/80 mmHg</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50">
          <div className="flex items-center gap-3 mb-4">
            <Thermometer className="w-8 h-8 text-orange-500" />
            <h3 className="font-bold text-gray-800">Temperature</h3>
          </div>
          <p className="text-4xl font-extrabold text-orange-600">98.4 <span className="text-lg text-gray-500">°F</span></p>
          <p className="text-xs text-gray-500 mt-2">Normal: 97-99°F</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-blue-50">
          <div className="flex items-center gap-3 mb-4">
            <Droplet className="w-8 h-8 text-teal-500" />
            <h3 className="font-bold text-gray-800">Blood Group</h3>
          </div>
          <p className="text-4xl font-extrabold text-teal-600">B+</p>
          <p className="text-xs text-gray-500 mt-2">Verified</p>
        </div>
      </div>

      <div className="mt-8 bg-white p-8 rounded-3xl shadow-md border border-blue-50">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Health Summary</h2>
        <div className="space-y-3 text-gray-700">
          <p>✅ <strong>Vitals Normal</strong> — Sab kuch range mein hai</p>
          <p>✅ <strong>No Critical Alerts</strong> — Koi emergency flag nahi</p>
          <p>✅ <strong>Last Checkup</strong> — 10 March 2025</p>
        </div>
      </div>
    </div>
  );
}
