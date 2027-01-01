import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { useRole } from "../../../hooks/useRole";
import { AdminMenu } from "../Menu/AdminMenu";
import { TutorMenu } from "../Menu/TutorMenu";
import { StudentMenu } from "../Menu/StudentMenu";
import {
  BookOpen,
  LayoutDashboard,
  User,
  Bookmark,
  MessageSquare,
  Calendar,
  LogOut,
  Menu as MenuIcon,
  X,
} from "lucide-react";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all ${
    isActive
      ? "bg-primary text-primary-content shadow-sm"
      : "text-base-content/80 hover:bg-base-200"
  }`;

const Logo = () => (
  <Link to="/" className="flex items-center gap-2.5 text-xl font-black text-primary tracking-tight">
    <div className="p-2 bg-primary/10 rounded-2xl">
      <BookOpen className="w-5 h-5" />
    </div>
    <span>TuitionDesk</span>
  </Link>
);

export const Sidebar = () => {
  const { user, logOut } = useAuth();
  const [role] = useRole();
  const [isOpen, setIsOpen] = useState(false);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Top Navbar */}
      <div className="bg-base-100/90 backdrop-blur-md flex items-center justify-between md:hidden border-b border-base-200 px-4 py-3 sticky top-0 z-40">
        <Logo />
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="btn btn-ghost btn-sm btn-square rounded-xl"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X className="w-5 h-5 text-error" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div onClick={closeSidebar} className="fixed inset-0 z-40 bg-black/50 md:hidden" />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col justify-between overflow-y-auto bg-base-100 w-64 px-4 py-6 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-200 border-r border-base-200 shadow-sm`}
      >
        <div className="space-y-6">
          <div className="px-2 flex items-center justify-between">
            <Logo />
            <button onClick={closeSidebar} className="btn btn-ghost btn-xs btn-square md:hidden">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* User badge */}
          <div className="bg-base-200/50 rounded-2xl p-3.5 flex items-center gap-3 border border-base-200">
            <img
              src={
                user?.photoURL ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user?.displayName || "User",
                )}&background=0284c7&color=fff`
              }
              alt={user?.displayName || "Avatar"}
              className="w-10 h-10 rounded-xl border border-primary/20 object-cover"
            />
            <div className="overflow-hidden flex-1">
              <p className="font-bold text-xs truncate">{user?.displayName || "Active User"}</p>
              {role && (
                <span className="badge badge-primary badge-xs uppercase font-extrabold text-[9px]">
                  {role}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4" onClick={closeSidebar}>
            <NavLink to="/dashboard" end className={linkClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Workspace Overview</span>
            </NavLink>

            {role === "admin" && <AdminMenu />}
            {role === "tutor" && <TutorMenu />}
            {role === "student" && <StudentMenu />}
          </div>
        </div>

        {/* Footer links */}
        <div className="pt-4 border-t border-base-200 space-y-1.5" onClick={closeSidebar}>
          <NavLink to="/dashboard/classes" className={linkClass}>
            <Calendar className="w-4 h-4" />
            <span>Class Calendar</span>
          </NavLink>

          <NavLink to="/dashboard/messages" className={linkClass}>
            <MessageSquare className="w-4 h-4" />
            <span>Messages</span>
          </NavLink>

          <NavLink to="/dashboard/saved" className={linkClass}>
            <Bookmark className="w-4 h-4" />
            <span>Saved</span>
          </NavLink>

          <NavLink to="/dashboard/profile" className={linkClass}>
            <User className="w-4 h-4" />
            <span>Profile Settings</span>
          </NavLink>

          <button
            onClick={() => logOut()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs text-error hover:bg-error/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};