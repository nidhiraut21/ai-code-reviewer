import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import { api } from "./services/api";
import { User } from "./types";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import { LogOut, Code2, History as HistoryIcon, LayoutDashboard } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [user, setUser] = useState<User | null>(api.getCurrentUser());

  const handleLogout = () => {
    api.logout();
    setUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-zinc-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-indigo-600">
              <Code2 className="w-8 h-8" />
              <span>AI Reviewer</span>
            </Link>
            
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <Link to="/" className="flex items-center gap-1 text-sm font-medium hover:text-indigo-600 transition-colors">
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-1 text-sm font-medium text-zinc-500 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              ) : (
                <Link to="/auth" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route 
              path="/auth" 
              element={user ? <Navigate to="/" /> : <Auth onAuthSuccess={setUser} />} 
            />
            <Route 
              path="/" 
              element={user ? <Dashboard /> : <Navigate to="/auth" />} 
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
