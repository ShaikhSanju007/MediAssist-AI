"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, Upload, Download, X, Eye, Loader2 } from "lucide-react";
import { Toaster, toast } from "sonner";
import { api } from "@/lib/api";

export default function PatientReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadStatus, setUploadStatus] = useState("Normal");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get("/reports/my");
      setReports(res.data);
    } catch (err) {
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return toast.error("Please select a file");
    if (!uploadName) return toast.error("Please enter report name");

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("name", uploadName);
      formData.append("status", uploadStatus);
      formData.append("file", uploadFile);

      await api.post("/reports/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Report uploaded successfully!");
      setShowUploadModal(false);
      setUploadName("");
      setUploadFile(null);
      setUploadStatus("Normal");
      fetchReports();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (report: any) => {
    try {
      const res = await api.get(`/reports/${report.id}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${report.name}.${report.file_path.split(".").pop()}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Download started!");
    } catch (err) {
      toast.error("Download failed");
    }
  };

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
          <h1 className="text-3xl font-extrabold text-gray-900">My Reports</h1>
          <p className="text-gray-600">All your medical reports in one place</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-gradient-to-r from-sky-600 to-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:from-sky-700 hover:to-blue-800 transition"
        >
          <Upload className="w-5 h-5" /> Upload New
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-blue-50 text-gray-500">
          No reports uploaded yet. Click "Upload New" to add one.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="bg-white p-6 rounded-2xl shadow-sm border border-blue-50 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="bg-sky-100 p-3 rounded-xl">
                  <FileText className="w-6 h-6 text-sky-700" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{report.name}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(report.uploaded).toLocaleDateString()} • {(report.file_size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-4 py-1 rounded-full text-sm font-bold ${
                  report.status === "Normal" ? "bg-emerald-100 text-emerald-700" : "bg-yellow-100 text-yellow-700"
                }`}>
                  {report.status}
                </span>
                <button
                  onClick={() => setSelectedReport(report)}
                  className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition"
                >
                  <Eye className="w-4 h-4" /> View
                </button>
                <button
                  onClick={() => handleDownload(report)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-8" onClick={() => setSelectedReport(null)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{selectedReport.name}</h3>
                <p className="text-sm text-gray-500">{new Date(selectedReport.uploaded).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            <div className="p-6 overflow-auto max-h-[70vh]">
              <ReportPreview report={selectedReport} />
              <button
                onClick={() => handleDownload(selectedReport)}
                className="mt-4 w-full bg-sky-600 hover:bg-sky-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition"
              >
                <Download className="w-5 h-5" /> Download Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-8" onClick={() => setShowUploadModal(false)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Upload Report</h3>
              <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Report Name</label>
                <input
                  type="text"
                  required
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="e.g., Blood Test"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                <select
                  value={uploadStatus}
                  onChange={(e) => setUploadStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl text-gray-900 bg-white"
                >
                  <option value="Normal">Normal</option>
                  <option value="Abnormal">Abnormal</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">File (JPG, PNG, PDF)</label>
                <input
                  type="file"
                  required
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-sky-100 file:text-sky-700 file:font-semibold"
                />
              </div>
              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upload"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Report Preview Component
function ReportPreview({ report }: { report: any }) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;

    const fetchFile = async () => {
      try {
        const res = await api.get(`/reports/${report.id}/download`, {
          responseType: "blob",
        });
        url = URL.createObjectURL(res.data);
        setFileUrl(url);
      } catch (err) {
        console.error("Preview failed");
      }
    };
    fetchFile();

    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [report.id]);

  if (!fileUrl) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
      </div>
    );
  }

  if (report.file_type === "application/pdf") {
    return (
      <iframe
        src={fileUrl}
        className="w-full h-[60vh] rounded-xl border border-gray-200"
        title="PDF Preview"
      />
    );
  }

  return (
    <img
      src={fileUrl}
      alt={report.name}
      className="w-full rounded-xl border border-gray-200"
    />
  );
}