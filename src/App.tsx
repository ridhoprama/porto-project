/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Home from "./pages/Home";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import { LogOut, Layout as LayoutIcon, Home as HomeIcon, FileText } from "lucide-react";
import { logout, getAuthToken } from "./lib/api";

function Navigation() {
  const location = useLocation();
  const isAdmin = !!getAuthToken();
  const isDashboard = location.pathname.startsWith("/admin");

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tighter text-white uppercase italic">
          Portfolio<span className="text-orange-500">.</span>
        </Link>
        
        <div className="flex items-center gap-8 text-sm font-medium">
          <Link to="/" className={`hover:text-orange-500 transition-colors ${location.pathname === "/" ? "text-orange-500" : "text-white/70"}`}>
            Home
          </Link>
          <Link to="/blog" className={`hover:text-orange-500 transition-colors ${location.pathname === "/blog" ? "text-orange-500" : "text-white/70"}`}>
            Blog
          </Link>
          {isAdmin && (
            <Link to="/admin" className={`hover:text-orange-500 transition-colors flex items-center gap-2 ${isDashboard ? "text-orange-500" : "text-white/70"}`}>
              <LayoutIcon size={16} />
              Dashboard
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-black text-white selection:bg-orange-500 selection:text-black">
        <Navigation />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin/*" element={<Admin />} />
          </Routes>
        </main>
        
        <footer className="py-20 px-6 border-t border-white/10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-white/40 text-sm">
              &copy; {new Date().getFullYear()} Modern Portfolio & CMS. Build with React + Express.
            </div>
            <div className="flex gap-6 text-sm">
              <Link to="/login" className="text-white/40 hover:text-white transition-colors">Admin Login</Link>
              <a href="#" className="text-white/40 hover:text-white transition-colors">Twitter</a>
              <a href="#" className="text-white/40 hover:text-white transition-colors">GitHub</a>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

