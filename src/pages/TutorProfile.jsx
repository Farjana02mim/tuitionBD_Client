import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Mail,
  Phone,
  ArrowLeft,
  ArrowRight,
  Calendar,
  BookOpen,
} from "lucide-react";
import { LoadingSpinner } from "../components/Shared/LoadingSpinner";
import { TutorReviews } from "../components/TutorReviews";
import { BookmarkButton } from "../components/BookmarkButton";

const API_URL =
  import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app";

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 bg-base-200/40 p-4 rounded-2xl border border-base-200">
    <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
    <div className="min-w-0">
      <span className="text-xs font-bold text-base-content block">{label}</span>
      <p className="text-xs text-base-content/80 mt-1 break-words">
        {value || "Not added yet"}
      </p>
    </div>
  </div>
);

const BackLink = () => (
  <Link
    to="/tutors"
    className="inline-flex items-center gap-2 text-xs font-bold text-base-content/60 hover:text-primary transition-colors"
  >
    <ArrowLeft className="w-4 h-4" />
    <span>Back to Tutors Directory</span>
  </Link>
);

// Apnar router-er path onujayi egulo change korun
const PATHS = {
  login: "/login",
  postTuition: "/dashboard/student/post-tuition",
  editProfile: "/dashboard/profile",
  tuitions: "/tuitions",
  manageUsers: "/dashboard/admin/users",
};

const ProfileActions = ({ tutor }) => {
  // undefined = auth check cholche, null = logged out
  const [user, setUser] = useState(undefined);

  useEffect(() => onAuthStateChanged(getAuth(), setUser), []);

  const { data: role, isError } = useQuery({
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

  if (user === undefined || (user && !role && !isError)) return null;

  const isOwnProfile =
    user?.email?.toLowerCase() === tutor.email?.toLowerCase();

  let action = null;
  if (!user) {
    action = ["Log in to hire a tutor", "Log in", PATHS.login];
  } else if (role === "student") {
    action = [
      "Want this tutor? Post your tuition requirement.",
      "Post Requirement for Tutors",
      PATHS.postTuition,
    ];
  } else if (role === "tutor") {
    action = isOwnProfile
      ? ["This is your public profile.", "Edit my profile", PATHS.editProfile]
      : ["Looking for students?", "Browse tuitions", PATHS.tuitions];
  } else if (role === "admin") {
    action = [
      "Manage this tutor from the admin panel.",
      "Manage users",
      PATHS.manageUsers,
    ];
  }

  if (!action) return null;
  const [text, label, to] = action;

  return (
    <div className="pt-4 border-t border-base-200 flex flex-col sm:flex-row items-center justify-between gap-4">
      <span className="text-xs text-base-content/60">{text}</span>
      <Link
        to={to}
        className="btn btn-primary btn-sm rounded-xl font-bold text-xs gap-1.5 shadow-sm"
      >
        <span>{label}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
};

export const TutorProfile = () => {
  const { id } = useParams();

  const {
    data: tutor,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["tutorProfile", id],
    queryFn: async () => {
      const res = await axios.get(
        `${API_URL}/tutors/${encodeURIComponent(id)}`,
      );
      return res.data.data;
    },
    enabled: Boolean(id),
    // 400/404 hole retry kore lav nai
    retry: (count, err) =>
      ![400, 404].includes(err.response?.status) && count < 2,
  });

  if (isLoading) {
    return <LoadingSpinner text="Fetching tutor profile details..." />;
  }

  if (isError || !tutor) {
    const notFound = [400, 404].includes(error?.response?.status);

    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        <BackLink />
        <p className="text-sm text-base-content">
          {notFound
            ? "This tutor profile was not found."
            : "Could not load the tutor profile."}
        </p>
        {!notFound && (
          <button onClick={() => refetch()} className="btn btn-primary btn-sm">
            Try again
          </button>
        )}
      </div>
    );
  }

  const joined = tutor.createdAt
    ? new Date(tutor.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    tutor.name || "Tutor",
  )}&background=0284c7&color=fff`;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-8">
      <BackLink />

      <div className="card bg-base-100 border border-base-200 p-8 rounded-3xl space-y-8 shadow-sm">
        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-base-200 text-center sm:text-left">
          <div className="avatar">
            <div className="w-28 h-28 rounded-3xl border-2 border-primary/20 shadow-sm overflow-hidden">
              <img
                src={tutor.photoURL || avatarFallback}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = avatarFallback;
                }}
                alt={tutor.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-base-content">
                {tutor.name}
              </h1>
              <div className="badge badge-primary badge-sm font-semibold uppercase text-[10px]">
                {tutor.role}
              </div>
            </div>

            {tutor.isVerified && (
              <div className="inline-flex items-center gap-1.5 text-xs text-primary font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified</span>
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoCard
            icon={GraduationCap}
            label="Academic Background"
            value={tutor.qualifications}
          />
          <InfoCard icon={Mail} label="Email" value={tutor.email} />
          <InfoCard
            icon={Briefcase}
            label="Teaching Experience"
            value={tutor.experience}
          />
          <InfoCard icon={Phone} label="Contact Phone" value={tutor.phone} />
          {tutor.subjects?.length > 0 && (
            <InfoCard
              icon={BookOpen}
              label="Subjects"
              value={tutor.subjects.join(", ")}
            />
          )}
          <InfoCard icon={Calendar} label="Member Since" value={joined} />
        </div>

        {/* Bio */}
        {tutor.about && (
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-base-content">
              Teaching Philosophy & Bio
            </h3>
            <p className="text-xs text-base-content/70 leading-relaxed bg-base-200/30 p-5 rounded-2xl border border-base-200">
              {tutor.about}
            </p>
          </div>
        )}

        <BookmarkButton type="tutor" itemId={tutor._id} />
        <TutorReviews tutorId={tutor._id} />

        {/* Role onujayi action */}
        <ProfileActions tutor={tutor} />
      </div>
    </div>
  );
};
