import { useAuth } from "../../hooks/useAuth";
import { useRole } from "../../hooks/useRole";
import { useQuery } from "@tanstack/react-query";
import { useAxiosSecure } from "../../hooks/useAxiosSecure";
import { Link } from "react-router-dom";
import {
  Users,
  BookOpen,
  FileText,
  DollarSign,
  PlusCircle,
  Search,
  ArrowRight,
} from "lucide-react";
import { LoadingSpinner } from "../../components/Shared/LoadingSpinner";

const INTRO = {
  admin: "Manage users, review tuition posts and check platform payments.",
  tutor: "Track your applications, ongoing tuitions and earnings.",
  student: "Post tuitions, review applicants and hire a tutor.",
};

const ACTIONS = {
  student: [
    { to: "/dashboard/student/post-tuition", icon: PlusCircle, title: "Post a Tuition", text: "Add subject, class, budget and location." },
    { to: "/dashboard/student/my-tuitions", icon: FileText, title: "My Tuitions & Applicants", text: "Review applications and hire." },
  ],
  tutor: [
    { to: "/dashboard/tutor/my-applications", icon: FileText, title: "My Applications", text: "See the status of your applications." },
  ],
  admin: [
    { to: "/dashboard/admin/users", icon: Users, title: "Manage Users", text: "Change roles or remove accounts." },
    { to: "/dashboard/admin/tuitions", icon: BookOpen, title: "Manage Tuitions", text: "Approve or reject posts." },
  ],
};

const EXPLORE = { to: "/tuitions", icon: Search, title: "Explore Tuition Board", text: "Browse all approved tuitions." };

const money = (n) => (n === undefined ? "–" : `$${n.toLocaleString()}`);

const StatCard = ({ label, value, note, icon: Icon, to }) => {
  const Tag = to ? Link : "div";
  return (
    <Tag to={to} className="card bg-base-100 border border-base-200 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-base-content/60">{label}</span>
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="text-2xl font-black mt-2">{value ?? "–"}</div>
      <div className="text-[11px] text-base-content/50 mt-1">{note}</div>
    </Tag>
  );
};

export const Overview = () => {
  const { user } = useAuth();
  const [role, isRoleLoading] = useRole();
  const axiosSecure = useAxiosSecure();

  const useData = (url, forRole) =>
    useQuery({
      queryKey: ["overview", url, user?.email],
      enabled: role === forRole,
      queryFn: async () => (await axiosSecure.get(url)).data,
    });

  const admin = useData("/admin/stats", "admin");
  const earnings = useData("/my-earnings", "tutor");
  const applications = useData("/my-applications", "tutor");
  const ongoing = useData("/my-ongoing-tuitions", "tutor");

  if (isRoleLoading || [admin, earnings, applications, ongoing].some((q) => q.isLoading)) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  let stats = [];
  const s = admin.data?.stats;

  if (role === "admin" && s) {
    stats = [
      { label: "Total Users", value: s.totalUsers, note: `${s.totalStudents} students, ${s.totalTutors} tutors`, icon: Users },
      { label: "Total Tuitions", value: s.totalTuitions, note: `${s.pendingTuitions} pending`, icon: BookOpen },
      { label: "Applications", value: s.totalApplications, note: `${s.approvedApplications} hired`, icon: FileText },
      { label: "Platform Volume", value: money(s.totalRevenue), note: `${s.totalPayments} payments`, icon: DollarSign },
    ];
  }

  if (role === "tutor") {
    const payments = earnings.data?.data;
    const total = payments?.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const apps = applications.data?.data;

    stats = [
      { label: "Total Earnings", value: money(total), note: payments ? `${payments.length} payments` : "", icon: DollarSign },
      { label: "Applications", value: apps?.length, note: apps ? `${apps.filter((a) => a.status === "pending").length} pending` : "", icon: FileText, to: "/dashboard/tutor/my-applications" },
      { label: "Ongoing Tuitions", value: ongoing.data?.data?.filter((t) => t.status === "assigned").length, note: "View details", icon: BookOpen, to: "/dashboard/tutor/ongoing" },
    ];
  }

  return (
    <div className="space-y-8">
      <div className="card bg-gradient-to-r from-primary/15 to-base-100 border border-primary/20 p-6 md:p-8 rounded-3xl space-y-3">
        {role && <span className="badge badge-primary uppercase text-xs font-bold">{role}</span>}
        <h1 className="text-2xl md:text-3xl font-black">
          Welcome back, {user?.displayName || "User"}!
        </h1>
        <p className="text-sm text-base-content/70">{INTRO[role]}</p>
      </div>

      {stats.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...(ACTIONS[role] || []), EXPLORE].map(({ to, icon: Icon, title, text }) => (
          <Link key={to} to={to} className="card bg-base-100 border border-base-200 p-6 rounded-2xl hover:border-primary group">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-primary/10 text-primary rounded-xl">
                <Icon className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-base-content/40 group-hover:text-primary" />
            </div>
            <h3 className="font-bold text-base mt-4">{title}</h3>
            <p className="text-xs text-base-content/60 mt-1">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};