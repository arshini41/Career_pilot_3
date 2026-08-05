import React from "react";
import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Calendar, 
  UserCog, 
  X 
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "New Interview", path: "/interview/new", icon: PlusCircle },
    { name: "History", path: "/history", icon: History },
    { name: "AI Study Plan", path: "/study-plan", icon: Calendar },
    { name: "Profile Settings", path: "/profile", icon: UserCog },
  ];

  const baseSidebarStyles = 
    "fixed inset-y-0 left-0 z-50 w-64 bg-dark-900 border-r border-dark-700 pt-16 transition-transform duration-300 lg:translate-x-0 lg:static lg:pt-0";

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm"
        />
      )}

      <aside className={`${baseSidebarStyles} ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {/* Mobile Header Controls */}
        <div className="flex items-center justify-between px-6 py-4 lg:hidden border-b border-dark-700">
          <span className="font-semibold text-lg text-white">Navigation</span>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="space-y-1.5 px-4 py-6">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-gray-400 hover:bg-dark-800 hover:text-white"
                }`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};
