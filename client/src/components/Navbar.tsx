import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { LogOut, User, Menu } from "lucide-react";

interface NavbarProps {
  onMenuToggle: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const { profile, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-dark-700 bg-dark-900/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="rounded-lg p-2 text-gray-400 hover:bg-dark-800 hover:text-white lg:hidden transition-colors"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-white tracking-wide">
            <span className="bg-gradient-to-r from-emerald-400 to-indigo-500 bg-clip-text text-transparent">
              CareerPilot AI
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-medium text-white">{profile?.full_name || "Student"}</span>
            <span className="text-xs text-gray-400 capitalize">{profile?.role || "Student"}</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-dark-800 border border-dark-700 text-gray-300 hover:bg-dark-700 hover:text-white transition-all duration-200"
            >
              <User className="h-4 w-4" />
            </Link>
            
            <button
              onClick={signOut}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-red-950/30 border border-red-900/30 text-red-400 hover:bg-red-900/30 hover:text-white transition-all duration-200"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
