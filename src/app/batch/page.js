"use client";
import { useState } from "react";
import { Users, RefreshCw, AlertCircle, Check, ArrowLeft, GraduationCap, ClipboardList } from "lucide-react";
import Link from "next/link";

export default function BatchGrader() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [maxMarks, setMaxMarks] = useState(50); // State for the max marks
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  const handleUpload = async () => {
    if (!file || !question) return alert("Please provide both the Answer PDF and the Question.");
    
    setLoading(true);
    setData([]);

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/evaluate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          pdfBase64: base64, 
          question, 
          maxMarks: Number(maxMarks) 
        }),
      });

      const result = await res.json();
      if (result.error) throw new Error(result.error);
      
      setData(result.results || []);
    } catch (err) {
      alert("Evaluation Error: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] p-8 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-black flex items-center gap-3 text-slate-900 tracking-tight">
              <GraduationCap className="text-indigo-600" size={40} /> 
              Professor<span className="text-indigo-600">Batch</span>
            </h1>
            <p className="text-slate-500 font-medium mt-1">Automated Multi-Student Grading System</p>
          </div>
          <Link href="/" className="group flex items-center text-slate-500 hover:text-indigo-600 font-bold transition-all bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
            <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" /> 
            Back to Dashboard
          </Link>
        </div>

        {/* Input Section */}
        <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 mb-10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-3">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-2">
                <ClipboardList size={16} className="text-indigo-500" /> Exam Question
              </label>
              <textarea 
                className="w-full border-2 border-slate-50 p-4 rounded-2xl bg-slate-50 outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 transition-all h-32 text-slate-700 font-medium"
                placeholder="Paste the exam question here..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <div className="md:col-span-1">
              <label className="block text-sm font-bold text-slate-700 mb-2">Max Marks</label>
              <input 
                type="number"
                className="w-full border-2 border-slate-50 p-4 rounded-2xl bg-slate-50 outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-indigo-600"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
              />
            </div>
          </div>

          <div className="border-2 border-dashed border-slate-200 rounded-3xl p-6 bg-slate-50/50">
            <label className="block text-sm font-bold text-slate-700 mb-3">Upload Students' Answer PDF (Multi-page)</label>
            <input 
              type="file" 
              accept="application/pdf" 
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:bg-indigo-600 file:text-white file:font-bold hover:file:bg-indigo-700 transition-all cursor-pointer"
              onChange={(e) => setFile(e.target.files[0])} 
            />
          </div>

          <button 
            onClick={handleUpload}
            disabled={loading}
            className="group w-full py-5 bg-indigo-600 text-white font-black rounded-2xl disabled:opacity-50 flex justify-center items-center gap-3 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
          >
            {loading ? (
              <>
                <RefreshCw className="animate-spin" size={24} /> 
                <span className="tracking-wide">AI is Grading the Batch...</span>
              </>
            ) : (
              <span className="tracking-wide">Run Automated Evaluation</span>
            )}
          </button>
        </div>

        {/* Results Table Section */}
        {data.length > 0 && (
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
             <div className="bg-slate-900 p-6">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <Check className="text-emerald-400" /> Evaluation Complete: {data.length} Students Processed
                </h2>
             </div>
             <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-widest text-xs border-b">Student</th>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-widest text-xs border-b">Grade / {maxMarks}</th>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-widest text-xs border-b">Integrity Check</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((res, i) => (
                    <tr key={i} className="hover:bg-indigo-50/30 transition-colors group">
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                            {res.studentId}
                          </div>
                          <span className="font-bold text-slate-700">Student Submission</span>
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black text-indigo-600">{res.score}</span>
                          <span className="text-slate-300 font-bold italic">/ {maxMarks}</span>
                        </div>
                      </td>
                      <td className="p-6">
                        {res.webScore > 40 ? (
                          <div className="flex items-center gap-2 text-rose-600 font-bold bg-rose-50 px-4 py-2 rounded-xl border border-rose-100 w-fit">
                            <AlertCircle size={16} /> 
                            <span>High Similarity ({res.webScore}%)</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 w-fit">
                            <Check size={16} /> 
                            <span>Original Logic</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          </div>
        )}
      </div>
    </main>
  );
}