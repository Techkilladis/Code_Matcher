"use client";
import { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Search,
  CheckCircle,
  ArrowLeft,
  ExternalLink,
  Globe,
} from "lucide-react";
import Link from "next/link";

export default function PlagiarismChecker() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleCheck = async () => {
    if (!code.trim()) return alert("Please paste some code to check.");

    setLoading(true);
    setResults(null); // Clear old results
    try {
      const res = await fetch("/api/plagiarism", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: code }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResults(data);
    } catch (err) {
      alert("Error: Could not complete the scan.");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Navigation / Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
              <ShieldCheck className="text-rose-600 h-10 w-10" />
              Deep<span className="text-rose-600">Scan</span>
            </h1>
            <p className="text-slate-500 mt-2 italic font-medium">
              Real-time Web & AI Plagiarism Engine
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center text-indigo-600 font-semibold hover:text-indigo-800 transition-colors bg-white px-4 py-2 rounded-lg shadow-sm border"
          >
            <ArrowLeft className="h-5 w-5 mr-1" /> Back to Dashboard
          </Link>
        </div>

        {/* Main Interface */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="p-8">
            <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
              Student Submission
            </label>
            <textarea
              className="w-full border border-slate-200 rounded-2xl p-6 font-mono text-sm bg-slate-50 text-slate-800 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 focus:bg-white transition-all shadow-inner h-72 mb-6 resize-none outline-none"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste code here to verify authenticity..."
            />

            <button
              onClick={handleCheck}
              disabled={loading}
              className={`w-full flex justify-center items-center py-5 px-4 rounded-2xl shadow-lg text-xl font-bold text-white transition-all transform active:scale-[0.98] ${
                loading ? "bg-slate-400" : "bg-rose-600 hover:bg-rose-700 hover:shadow-rose-500/30"
              }`}
            >
              {loading ? (
                <>
                  <Search className="animate-spin h-6 w-6 mr-3" />
                  Analyzing 400B+ Documents...
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-3 h-7 w-7" />
                  Run Global Web Scan
                </>
              )}
            </button>
          </div>

          {/* Results Section */}
          {results && (
            <div className="bg-slate-50 border-t border-slate-200 p-8 space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black text-slate-900">Analysis Report</h2>
                <span className="px-4 py-1.5 bg-white border border-slate-300 rounded-full text-xs font-bold text-slate-500 uppercase">
                  Scan ID: {Math.random().toString(36).substr(2, 9)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className={`p-8 rounded-3xl text-center shadow-xl transition-all border-b-8 ${
                  (results.aiProbability || 0) > 50 ? "bg-white border-red-500" : "bg-white border-emerald-500"
                }`}>
                  <p className="font-bold uppercase tracking-widest text-xs text-slate-400 mb-2">AI Probability</p>
                  <p className={`text-6xl font-black ${(results.aiProbability || 0) > 50 ? "text-red-600" : "text-emerald-600"}`}>
                    {results.aiProbability || 0}%
                  </p>
                </div>

                <div className={`p-8 rounded-3xl text-center shadow-xl transition-all border-b-8 ${
                  (results.plagiarismScore || 0) > 50 ? "bg-white border-amber-500" : "bg-white border-emerald-500"
                }`}>
                  <p className="font-bold uppercase tracking-widest text-xs text-slate-400 mb-2">Web Plagiarism</p>
                  <p className={`text-6xl font-black ${(results.plagiarismScore || 0) > 50 ? "text-amber-600" : "text-emerald-600"}`}>
                    {results.plagiarismScore || 0}%
                  </p>
                </div>
              </div>

              {/* Verdict Card */}
              <div className={`p-6 rounded-2xl border-l-8 flex items-start gap-4 shadow-sm ${
                results.plagiarismScore > 50 ? "bg-amber-50 border-amber-400" : "bg-emerald-50 border-emerald-400"
              }`}>
                {results.plagiarismScore > 50 ? (
                  <AlertTriangle className="text-amber-600 h-8 w-8 shrink-0 mt-1" />
                ) : (
                  <CheckCircle className="text-emerald-600 h-8 w-8 shrink-0 mt-1" />
                )}
                <div>
                  <h3 className="font-black text-xl text-slate-900 mb-1 tracking-tight">
                    Verdict: {results.verdict}
                  </h3>
                  <p className="text-slate-600 leading-relaxed font-medium">
                    {results.analysis}
                  </p>
                </div>
              </div>

              {/* Source List (Dynamic) */}
              {results.sources && results.sources.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Globe className="h-4 w-4" /> Matched External Sources
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {results.sources.slice(0, 5).map((source, i) => (
                      <a
                        key={i}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-rose-300 hover:shadow-md transition-all"
                      >
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 group-hover:text-rose-600 transition-colors truncate max-w-[280px] sm:max-w-md">
                            {source.title || "External Source Match"}
                          </span>
                          <span className="text-xs text-slate-400 truncate max-w-[250px]">
                            {source.url}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-black text-slate-600">
                            {source.score}% Match
                          </span>
                          <ExternalLink className="h-4 w-4 text-slate-300 group-hover:text-rose-500" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}