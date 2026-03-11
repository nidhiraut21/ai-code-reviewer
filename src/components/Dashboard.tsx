import { useState, useEffect } from "react";
import { api } from "../services/api";
import { reviewCode } from "../services/gemini";
import { Review, ReviewResult } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  History as HistoryIcon, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Lightbulb,
  Copy,
  Check,
  ChevronRight,
  Code2
} from "lucide-react";
import ReactMarkdown from "react-markdown";

const LANGUAGES = [
  "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust", "PHP", "Ruby", "Swift"
];

export default function Dashboard() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("JavaScript");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [history, setHistory] = useState<Review[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await api.getReviews();
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const handleReview = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const reviewResult = await reviewCode(code, language);
      setResult(reviewResult);
      await api.saveReview(code, language, reviewResult);
      loadHistory();
    } catch (err) {
      console.error("Review failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectFromHistory = (review: Review) => {
    setCode(review.code);
    setLanguage(review.language);
    setResult(review.result);
    setShowHistory(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Editor Section */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-zinc-50 border-b border-zinc-200">
            <div className="flex items-center gap-4">
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-white border border-zinc-300 rounded-md px-3 py-1 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleCopy}
                className="p-2 hover:bg-zinc-200 rounded-md transition-colors text-zinc-500"
                title="Copy Code"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </button>
              <button 
                onClick={() => setShowHistory(!showHistory)}
                className="lg:hidden p-2 hover:bg-zinc-200 rounded-md transition-colors text-zinc-500"
                title="History"
              >
                <HistoryIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="relative">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              spellCheck={false}
              className="w-full h-[400px] p-4 font-mono text-sm bg-zinc-900 text-zinc-100 outline-none resize-none leading-relaxed"
            />
            <button
              onClick={handleReview}
              disabled={loading || !code.trim()}
              className="absolute bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Review Code
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                result.status === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                result.status === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
                'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                {result.status === 'success' ? <CheckCircle2 className="w-6 h-6 shrink-0" /> :
                 result.status === 'error' ? <AlertCircle className="w-6 h-6 shrink-0" /> :
                 <Lightbulb className="w-6 h-6 shrink-0" />}
                <div>
                  <h3 className="font-bold text-lg">{result.message}</h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.details.map((detail, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        detail.type === 'syntax' ? 'bg-red-100 text-red-700' :
                        detail.type === 'logic' ? 'bg-orange-100 text-orange-700' :
                        detail.type === 'practice' ? 'bg-blue-100 text-blue-700' :
                        'bg-indigo-100 text-indigo-700'
                      }`}>
                        {detail.type}
                      </span>
                      {detail.line && <span className="text-xs text-zinc-400 font-mono">Line {detail.line}</span>}
                    </div>
                    <p className="text-zinc-700 text-sm leading-relaxed">{detail.description}</p>
                    {detail.suggestion && (
                      <div className="mt-2 p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Suggestion</p>
                        <pre className="text-xs font-mono text-indigo-600 overflow-x-auto whitespace-pre-wrap">
                          {detail.suggestion}
                        </pre>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* History Sidebar */}
      <div className={`lg:col-span-4 lg:block ${showHistory ? 'fixed inset-0 z-50 bg-white p-6' : 'hidden'}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-indigo-600" />
            Review History
          </h2>
          {showHistory && (
            <button onClick={() => setShowHistory(false)} className="text-zinc-500 hover:text-zinc-900">
              Close
            </button>
          )}
        </div>

        <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-200px)] pr-2">
          {history.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-zinc-200 rounded-2xl">
              <Code2 className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <p className="text-zinc-400 text-sm">No reviews yet</p>
            </div>
          ) : (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => selectFromHistory(item)}
                className="w-full text-left p-4 rounded-xl border border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                    {item.language}
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-medium text-zinc-800 line-clamp-1 mb-1">
                  {item.result.message}
                </p>
                <div className="flex items-center text-[10px] text-zinc-400 group-hover:text-indigo-600 transition-colors">
                  View details <ChevronRight className="w-3 h-3 ml-1" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
