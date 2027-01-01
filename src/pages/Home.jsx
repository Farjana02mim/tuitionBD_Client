import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Search,
  GraduationCap,
  ShieldCheck,
  Zap,
  ArrowRight,
  MapPin,
  Calendar,
  CreditCard,
} from "lucide-react";
import { safeDateString } from "../utils/formatters";
import { LoadingSpinner } from "../components/Shared/LoadingSpinner";
import { HowItWorks } from "../components/HowItWorks";

const API_URL =
  import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app";

const avatarOf = (t) =>
  t.photoURL ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(t.name || "Tutor")}&background=4329d6&color=fff`;

const initialsFallback = (t) => (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = avatarOf({ name: t.name });
};

const WHY_US = [
  {
    icon: ShieldCheck,
    title: "Compare before you hire",
    text: "Read each applicant's qualifications, experience and expected salary.",
  },
  {
    icon: CreditCard,
    title: "Stripe checkout",
    text: "You pay only when you choose a tutor, through Stripe's secure checkout.",
  },
  {
    icon: Zap,
    title: "Role-based dashboards",
    text: "Separate workspaces for students, tutors and admins.",
  },
];

const useRole = () => {
  const [user, setUser] = useState(null);
  useEffect(() => onAuthStateChanged(getAuth(), setUser), []);

  const { data } = useQuery({
    queryKey: ["userRole", user?.email],
    queryFn: async () => {
      const token = await user.getIdToken();
      const res = await axios.get(
        `${API_URL}/users/${encodeURIComponent(user.email)}/role`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return res.data.role;
    },
    enabled: Boolean(user?.email),
  });

  return user ? data : undefined;
};

export const Home = () => {
  const role = useRole();
  const applyLabel = role === "tutor" ? "View & Apply" : "View Details";
  const primary =
    role === "student"
      ? { to: "/dashboard/student/post-tuition", label: "Post a Tuition" }
      : { to: "/tuitions", label: "Browse Tuitions" };
  const [active, setActive] = useState(0);

  const {
    data: tuitionsData = [],
    isLoading: isTuitionsLoading,
    isError: isTuitionsError,
  } = useQuery({
    queryKey: ["latestTuitions"],
    queryFn: async () => {
      const res = await axios.get(`${API_URL}/tuitions?limit=6&sort=newest`);
      return res.data?.data || [];
    },
  });

  const { data: tutorsResult, isLoading: isTutorsLoading } = useQuery({
    queryKey: ["latestTutors"],
    queryFn: async () => (await axios.get(`${API_URL}/tutors?limit=4`)).data,
  });

  const tutorsData = tutorsResult?.data || [];
  const tutorTotal = tutorsResult?.total || 0;
  const heroTutors = tutorsData;
  const heroTuitions = tuitionsData.slice(0, 3);
  const current = heroTuitions[active] || heroTuitions[0];

  return (
    <div className="space-y-24 pb-20">
      {/* 1. HERO */}
      <section className="bg-gradient-to-br from-primary/10 via-base-100 to-secondary/5 border-b border-base-200 py-16 lg:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-7 text-center lg:text-left"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-base-content">
              Find the right tutor for your next chapter
            </h1>
            <p className="text-base sm:text-lg text-base-content/70 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Post what you need to learn, compare tutor applications, and pay
              securely with Stripe when you hire.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link
                to={primary.to}
                className="btn btn-primary btn-lg rounded-2xl gap-2"
              >
                <Search className="w-5 h-5" /> {primary.label}
              </Link>
              <Link
                to="/tutors"
                className="btn btn-outline btn-lg rounded-2xl gap-2"
              >
                <GraduationCap className="w-5 h-5" /> Find Tutors
              </Link>
            </div>

            {heroTutors.length > 0 && (
              <div className="flex items-center justify-center lg:justify-start gap-4">
                <div className="flex -space-x-3">
                  {heroTutors.map((t) => (
                    <Link key={t._id} to={`/tutors/${t._id}`} title={t.name}>
                      <img
                        src={avatarOf(t)}
                        onError={initialsFallback(t)}
                        alt={t.name}
                        className="w-11 h-11 rounded-full object-cover border-2 border-base-100"
                      />
                    </Link>
                  ))}
                </div>
                <p className="text-sm text-base-content/70">
                  <strong className="text-base-content">{tutorTotal}</strong>{" "}
                  {tutorTotal === 1 ? "tutor" : "tutors"} on TuitionDesk
                </p>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-5 w-full max-w-md mx-auto"
          >
            <div className="bg-base-100 rounded-3xl border border-base-200 shadow-2xl p-6 space-y-5">
              {isTuitionsLoading ? (
                <div className="skeleton h-64 w-full rounded-2xl" />
              ) : !current ? (
                <p className="text-sm text-center text-base-content/60 py-16">
                  {isTuitionsError
                    ? "Could not load tuitions."
                    : "No open tuitions right now."}
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-base-content/70">
                      Latest tuition posts
                    </h2>
                    <span className="badge badge-success badge-sm">Open</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-2xl font-extrabold text-base-content break-words">
                      {current.subject}
                    </h3>
                    <p className="text-sm text-base-content/60">
                      Class {current.class}
                    </p>
                  </div>

                  <p className="text-3xl font-black text-primary">
                    ${current.budget}
                    <span className="text-sm font-medium text-base-content/60">
                      {" "}
                      / month
                    </span>
                  </p>

                  <div className="space-y-2 text-sm text-base-content/70 border-t border-base-200 pt-4">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary shrink-0" />
                      {current.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary shrink-0" />
                      {current.schedule || "Flexible"}
                    </p>
                  </div>

                  <Link
                    to={`/tuitions/${current._id}`}
                    className="btn btn-primary btn-block rounded-xl gap-2"
                  >
                    {applyLabel} <ArrowRight className="w-4 h-4" />
                  </Link>

                  {heroTuitions.length > 1 && (
                    <div className="flex gap-2">
                      {heroTuitions.map((t, i) => (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() => setActive(i)}
                          aria-pressed={t._id === current._id}
                          className={`btn btn-xs flex-1 min-w-0 ${
                            t._id === current._id ? "btn-neutral" : "btn-ghost"
                          }`}
                        >
                          <span className="truncate">{t.subject}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <HowItWorks />

      {/* 3. LATEST TUITIONS */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-200 pb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
            Latest Tuition Posts
          </h2>
          <Link
            to="/tuitions"
            className="btn btn-outline btn-sm rounded-xl font-bold text-xs gap-1.5"
          >
            View All Tuitions <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isTuitionsLoading ? (
          <LoadingSpinner text="Loading recent tuitions..." />
        ) : tuitionsData.length === 0 ? (
          <p className="text-center text-xs text-base-content/60 p-12">
            {isTuitionsError
              ? "Could not load tuitions."
              : "No tuitions posted yet. Be the first to post!"}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tuitionsData.map((t, index) => (
              <motion.div
                key={t._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="card bg-base-100 border border-base-200 p-6 rounded-3xl space-y-4 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="badge badge-primary badge-sm font-semibold text-[10px] mb-1.5">
                        Class: {t.class}
                      </span>
                      <h3 className="font-extrabold text-base text-base-content leading-snug">
                        {t.subject}
                      </h3>
                    </div>
                    <span className="font-black text-primary text-base">
                      ${t.budget}/mo
                    </span>
                  </div>
                  <p className="text-xs text-base-content/70 line-clamp-2 leading-relaxed">
                    {t.description || "No description added."}
                  </p>
                  <div className="space-y-1.5 pt-2 border-t border-base-200 text-xs text-base-content/70">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="truncate">{t.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span>{t.schedule || "Flexible"}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-base-200 flex items-center justify-between">
                  <span className="text-[11px] text-base-content/50">
                    {safeDateString(t.createdAt, t)}
                  </span>
                  <Link
                    to={`/tuitions/${t._id}`}
                    className="btn btn-primary btn-sm rounded-xl font-bold text-xs gap-1"
                  >
                    {applyLabel} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 4. LATEST TUTORS */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-200 pb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
            New Tutors
          </h2>
          <Link
            to="/tutors"
            className="btn btn-outline btn-sm rounded-xl font-bold text-xs gap-1.5"
          >
            Browse All Tutors <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isTutorsLoading ? (
          <LoadingSpinner text="Fetching tutors..." />
        ) : tutorsData.length === 0 ? (
          <p className="text-center text-xs text-base-content/60 p-12">
            No tutors to show yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tutorsData.map((tutor, index) => (
              <motion.div
                key={tutor._id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="card bg-base-100 border border-base-200 rounded-3xl p-6 text-center space-y-4 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <img
                    src={avatarOf(tutor)}
                    onError={initialsFallback(tutor)}
                    alt={tutor.name}
                    className="w-24 h-24 mx-auto rounded-full object-cover border-2 border-primary/20"
                  />
                  <h3 className="font-extrabold text-base text-base-content">
                    {tutor.name}
                  </h3>
                  {(tutor.qualifications || tutor.experience) && (
                    <p className="text-xs text-base-content/70 line-clamp-2">
                      {tutor.qualifications || tutor.experience}
                    </p>
                  )}
                </div>
                <Link
                  to={`/tutors/${tutor._id}`}
                  className="btn btn-primary btn-outline btn-block btn-sm rounded-xl font-bold text-xs"
                >
                  View Profile
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="py-16 px-4 md:px-8 border-y border-base-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <h2 className="text-center text-3xl font-extrabold text-base-content tracking-tight">
            Why Choose TuitionDesk?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WHY_US.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="card bg-base-100 border border-base-200 p-6 rounded-3xl shadow-sm space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-base-content">{title}</h3>
                <p className="text-xs text-base-content/70 leading-relaxed">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
