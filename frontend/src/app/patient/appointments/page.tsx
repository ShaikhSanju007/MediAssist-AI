"use client";
import {useRouter} from "next/navigation";
import { ArrowLeft, Calendar, Clock, User, Video, Phone } from "lucide-react";
import { Toaster } from "sonner";

export default function PatientAppointmentsPage() {
    const router = useRouter();
    const appointments = [
        {
            id: 1,
            doctor: "Dr. Raj Mehra",
            specialization: "General Physicion",
            date: "15 Apr 2025",
            time: "11:00 AM",
            type: "In-person",
            status: "Completed",
            icon: User,
        },
    ];

    return (
    <div className="min-h-screen bg-[#e8f1f8] p-8 font-sans">
      <Toaster position="top-center" />
      <button 
        onClick={() => router.push("/patient")}
        className="flex items-center gap-2 text-sky-700 font-bold mb-6 hover:underline"
      >
        <ArrowLeft className="w-5 h-5" /> Back to Dashboard
      </button>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">My Appointments</h1>
          <p className="text-gray-600">Book and manage your doctor visits</p>
        </div>
        <button className="bg-gradient-to-r from-sky-600 to-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg">
          <Calendar className="w-5 h-5" /> Book New Appointment
        </button>
      </div>

      {/* Upcoming Appointment Highlight */}
      <div className="bg-gradient-to-r from-sky-600 to-blue-800 p-8 rounded-3xl shadow-lg text-white mb-8">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sky-200 font-medium mb-2">Next Appointment</p>
            <h2 className="text-3xl font-extrabold mb-2">15 April 2025</h2>
            <p className="text-sky-100 flex items-center gap-2">
              <Clock className="w-5 h-5" /> 10:30 AM
            </p>
            <div className="mt-4 space-y-1">
              <p className="font-bold">Dr. Raj Mehra</p>
              <p className="text-sm text-sky-200">General Physician</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="bg-white text-sky-700 p-4 rounded-2xl hover:bg-sky-50 transition">
              <Video className="w-6 h-6" />
            </button>
            <button className="bg-white text-sky-700 p-4 rounded-2xl hover:bg-sky-50 transition">
              <Phone className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* All Appointments */}
      <h2 className="text-xl font-bold text-gray-800 mb-4">All Appointments</h2>
      <div className="space-y-4">
        {appointments.map((appt) => {
          const Icon = appt.icon;
          return (
            <div key={appt.id} className="bg-white p-6 rounded-2xl shadow-sm border border-blue-50 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${
                  appt.status === "Upcoming" ? "bg-sky-100 text-sky-700" : "bg-gray-100 text-gray-500"
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{appt.doctor}</h3>
                  <p className="text-sm text-gray-500">{appt.specialization}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {appt.date}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {appt.time}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className={`px-4 py-1 rounded-full text-xs font-bold ${
                  appt.status === "Upcoming" 
                    ? "bg-emerald-100 text-emerald-700" 
                    : "bg-gray-200 text-gray-600"
                }`}>
                  {appt.status}
                </span>
                <p className="text-xs text-gray-500 mt-2">{appt.type}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
