import React from "react";
import { Link } from "react-router-dom";
import { Gift } from "lucide-react";

export function Header() {
  return (
    <header className="relative z-10">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="p-2 bg-berry-600 rounded-xl shadow-lg shadow-berry-600/30 group-hover:rotate-[-8deg] transition-transform duration-300">
            <Gift className="w-5 h-5 text-white" />
          </span>
          <span className="font-display font-black text-xl text-pine-950 tracking-tight">
            Santa<span className="text-berry-600">Swap</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2 text-sm font-bold">
          <Link to="/quick" className="px-3 py-2 rounded-lg text-pine-700 hover:bg-pine-100 transition-colors">
            Quick Draw
          </Link>
          <Link
            to="/create"
            className="px-4 py-2 rounded-lg bg-pine-800 text-white hover:bg-pine-900 transition-colors shadow-md shadow-pine-900/15"
          >
            Host an Event
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative z-10 mt-16 border-t border-snow-200 bg-white/60">
      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-pine-500">
        <p className="font-semibold">
          🎄 SantaSwap — free Secret Santa, no signup, no peeking.
        </p>
        <div className="flex gap-4 font-bold">
          <Link to="/" className="hover:text-pine-800 transition-colors">Home</Link>
          <Link to="/create" className="hover:text-pine-800 transition-colors">Host</Link>
          <Link to="/quick" className="hover:text-pine-800 transition-colors">Quick Draw</Link>
        </div>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-snow-50 text-pine-950">
      <Header />
      <main className="flex-1 relative">{children}</main>
      <Footer />
    </div>
  );
}
