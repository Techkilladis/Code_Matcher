"use client";
import { useState, useEffect } from "react";
import {
  UploadCloud,
  CheckCircle,
  FileText,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  BrainCircuit,
  Globe,
} from "lucide-react";

export default function Home() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [question, setQuestion] = useState("");
  const [maxMarks, setMaxMarks] = useState(50);
  const [imageBase64, setImageBase64] = useState(null);
  const [mimeType, setMimeType] = useState("");
  const [ocrCode, setOcrCode] = useState("");
  const [results, setResults] = useState(null);

  useEffect(() => {
    const cachedQ = localStorage.getItem("examQuestion");
    const cachedMarks = localStorage.getItem("maxMarks");
    if (cachedQ) setQuestion(cachedQ);
    if (cachedMarks) setMaxMarks(Number(cachedMarks));
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => setImageBase64(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleExtractCode = async () => {
    if (!imageBase64 || !question)
      return alert("Please upload an image and enter the question.");

    setLoading(true);
    localStorage.setItem("examQuestion", question);
    localStorage.setItem("maxMarks", maxMarks);

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setOcrCode(data.extractedCode);
      setStep(2);
    } catch (err) {
      alert("Error: Could not extract text from the image.");
    }
    setLoading(false);
  };

  const handleEvaluate = async () => {
    setLoading(true);
    try {
      // 1. Fetch AI Detection Results First
      const aiRes = await fetch("/api/ai-detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ocrCode }),
      });
      const aiData = await aiRes.json();

      // 2. Fetch Logic Evaluation & Web Plagiarism
      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          question, 
          studentCode: ocrCode, 
          maxMarks 
        }),
      });
      const evalData = await evalRes.json();

      if (evalData.error) throw new Error(evalData.error);

      // Combine all data into the results state
      setResults({
        ...evalData.evaluation,
        aiProbability: aiData.aiProbability || 0,
        aiReasoning: aiData.reasoning || "No AI markers found."
      });
      
      setStep(3);
    } catch (err) {
      alert("Error: Evaluation failed.");
    }
    setLoading(false);
  };

  const resetFlow = () => {
    setStep(1);
    setImageBase64(null);
    setOcrCode("");
    setResults(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header & Stepper */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <CheckCircle className="text-indigo-600 h-10 w-10" />
              CodeMatcher <span className="text-indigo-600">AI</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">Automated Grading & Integrity Suite</p>
          </div>
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-sm transition-all ${step === s ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400"}`}>
                  {s}
                </div>
                {s < 3 && <div className="w-8 h-px bg-slate-200 mx-2" />}
              </div>
            ))}
          </div>
        </div>

        {/* Main Interface */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
          {step === 1 && (
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                  <div>
                    <label className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-2">Problem Statement</label>
                    <textarea
                      className="w-full border-2 border-slate-100 rounded-2xl p-4 text-slate-800 font-medium bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none outline-none h-40"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Enter the question given to the student..."
                    />
                  </div>
                  <div className="w-full md:w-1/3">
                    <label className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-2">Max Marks</label>
                    <input
                      type="number"
                      className="w-full border-2 border-slate-100 rounded-2xl p-4 text-slate-800 font-bold bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none"
                      value={maxMarks}
                      onChange={(e) => setMaxMarks(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col h-full">
                  <label className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-2">Answer Sheet Image</label>
                  <label className={`flex-1 flex flex-col items-center justify-center border-4 border-dashed rounded-3xl transition-all cursor-pointer group ${imageBase64 ? "border-indigo-500 bg-indigo-50/50" : "border-slate-100 hover:border-indigo-200 hover:bg-slate-50"}`}>
                    {!imageBase64 ? (
                      <div className="text-center p-6">
                        <UploadCloud className="mx-auto h-12 w-12 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                        <p className="mt-4 text-sm font-bold text-slate-500">Drop PNG/JPG here</p>
                      </div>
                    ) : (
                      <div className="text-center p-6">
                        <CheckCircle className="mx-auto h-12 w-12 text-indigo-600 mb-2" />
                        <p className="text-sm font-black text-indigo-600">Image Ready</p>
                        <p className="text-xs text-indigo-400 mt-1">Click to change</p>
                      </div>
                    )}
                    <input type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <button
                onClick={handleExtractCode}
                disabled={loading}
                className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-black transition-all shadow-xl disabled:opacity-50 active:scale-[0.98]"
              >
                {loading ? <RefreshCw className="animate-spin mx-auto h-7 w-7" /> : "START OCR EXTRACTION"}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="p-8 space-y-6 animate-in slide-in-from-right-8 duration-500">
               <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-900">OCR Output Verification</h2>
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-100 font-bold text-xs uppercase">
                   <AlertTriangle className="h-4 w-4" /> Edit Typos if any
                </div>
              </div>

              <textarea
                className="w-full border-2 border-slate-100 rounded-2xl p-6 font-mono text-sm bg-slate-50 text-slate-800 h-96 focus:bg-white transition-all outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500"
                value={ocrCode}
                onChange={(e) => setOcrCode(e.target.value)}
              />

              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="px-8 py-5 border-2 border-slate-100 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all">Back</button>
                <button
                  onClick={handleEvaluate}
                  disabled={loading}
                  className="flex-1 py-5 bg-emerald-600 text-white font-black text-lg rounded-2xl hover:bg-emerald-700 shadow-xl shadow-emerald-200 transition-all disabled:opacity-50"
                >
                  {loading ? <RefreshCw className="animate-spin mx-auto h-7 w-7" /> : "PROCEED TO EVALUATION"}
                </button>
              </div>
            </div>
          )}

          {step === 3 && results && (
            <div className="p-8 space-y-8 animate-in zoom-in-95 duration-700">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Final Grade" value={`${results.score}`} sub={`/${maxMarks}`} color="indigo" />
                <StatCard label="Logic Match" value={`${results.matchPercentage}%`} color="purple" icon={<BrainCircuit className="h-4 w-4" />} />
                <StatCard label="AI Probability" value={`${results.aiProbability}%`} color={results.aiProbability > 50 ? "rose" : "emerald"} />
                <StatCard label="Web Plagiarism" value={`${results.webScore}%`} color={results.webScore > 50 ? "rose" : "emerald"} icon={<Globe className="h-4 w-4" />} />
              </div>

              <div className={`p-6 rounded-3xl border-2 flex items-center gap-5 ${results.webScore > 50 || results.aiProbability > 50 ? "bg-rose-50 border-rose-100" : "bg-emerald-50 border-emerald-100"}`}>
                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-sm ${results.webScore > 50 ? "bg-rose-600 text-white" : "bg-emerald-600 text-white"}`}>
                   {results.webScore > 50 ? <AlertTriangle className="h-8 w-8" /> : <ShieldCheck className="h-8 w-8" />}
                </div>
                <div>
                   <p className="text-xs font-black uppercase tracking-widest text-slate-400">Integrity Verdict</p>
                   <h3 className="text-2xl font-black text-slate-900">{results.verdict || results.plagiarismVerdict}</h3>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-500" /> Professor's Evaluation
                </h3>
                <div className="p-8 bg-slate-50 border-2 border-slate-100 rounded-3xl text-slate-700 font-medium leading-relaxed shadow-inner">
                  {results.feedback}
                </div>
              </div>

              <button onClick={resetFlow} className="w-full py-5 border-2 border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all flex justify-center items-center gap-2">
                <RefreshCw className="h-5 w-5" /> RE-SCAN NEW STUDENT
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function StatCard({ label, value, sub, color, icon }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
  };

  return (
    <div className={`p-6 rounded-3xl border text-center shadow-sm ${colors[color]}`}>
      <p className="font-black text-[10px] uppercase tracking-tighter mb-2 flex items-center justify-center gap-1 opacity-70">
        {icon} {label}
      </p>
      <p className="text-4xl font-black tracking-tight">
        {value}<span className="text-lg opacity-40">{sub}</span>
      </p>
    </div>
  );
}