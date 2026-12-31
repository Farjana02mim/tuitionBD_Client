import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import { useRole } from "../../../hooks/useRole";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import Swal from "sweetalert2";
import { User, Mail, Phone, Image, Save } from "lucide-react";
import { LoadingSpinner } from "../../../components/Shared/LoadingSpinner";

const EMPTY = {
  name: "",
  photoURL: "",
  phone: "",
  qualifications: "",
  experience: "",
  subjects: "",
  about: "",
};

const Field = ({ id, label, icon: Icon, textarea, ...props }) => {
  const Tag = textarea ? "textarea" : "input";
  const style = textarea
    ? "textarea rounded-2xl"
    : `input input-sm rounded-xl ${Icon ? "pl-9" : ""}`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-bold">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 z-10 text-base-content/40 pointer-events-none" />
        )}
        <Tag id={id} className={`${style} w-full text-xs`} {...props} />
      </div>
    </div>
  );
};

export const ProfileSettings = () => {
  const { user, updateUserProfile } = useAuth();
  const [role] = useRole();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: dbUser, isLoading, isError } = useQuery({
    queryKey: ["userProfile", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => (await axiosSecure.get("/user/profile")).data.user,
  });

  useEffect(() => {
    setForm({
      name: dbUser?.name || user?.displayName || "",
      photoURL: dbUser?.photoURL || user?.photoURL || "",
      phone: dbUser?.phone || "",
      qualifications: dbUser?.qualifications || "",
      experience: dbUser?.experience || "",
      subjects: dbUser?.subjects?.join(", ") || "",
      about: dbUser?.about || "",
    });
  }, [dbUser, user]);

  const bind = (id) => ({
    id,
    value: form[id],
    onChange: (e) => setForm((prev) => ({ ...prev, [id]: e.target.value })),
  });

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      if (form.name !== user?.displayName || form.photoURL !== user?.photoURL) {
        await updateUserProfile(form.name, form.photoURL);
      }

      const payload = {
        name: form.name,
        phone: form.phone,
        photoURL: form.photoURL,
      };

      if (role === "tutor") {
        payload.qualifications = form.qualifications;
        payload.experience = form.experience;
        payload.about = form.about;
        payload.subjects = form.subjects
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }

      await axiosSecure.patch("/user/profile", payload);
      queryClient.invalidateQueries({ queryKey: ["userProfile", user?.email] });
      queryClient.invalidateQueries({ queryKey: ["tutorProfile"] });

      Swal.fire({
        icon: "success",
        title: "Profile Updated",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading profile settings..." />;
  }

  const avatar =
    form.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || "User")}&background=0284c7&color=fff`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-base-200 pb-4">
        <h1 className="text-2xl font-black tracking-tight">Profile Settings</h1>
        <p className="text-xs text-base-content/60 mt-1">
          Update your name, photo and contact details.
        </p>
      </div>

      <div className="card bg-base-100 border border-base-200 p-6 md:p-8 rounded-3xl space-y-6 shadow-sm">
        <div className="flex items-center gap-4">
          <img
            src={avatar}
            alt="Avatar"
            className="w-16 h-16 rounded-full object-cover border-2 border-primary/20"
          />
          <div>
            <h3 className="font-bold text-lg">{form.name || "User"}</h3>
            <p className="text-xs text-base-content/60">{user?.email}</p>
            {role && (
              <span className="badge badge-primary badge-sm uppercase text-[10px] mt-1">
                {role}
              </span>
            )}
          </div>
        </div>

        {isError && (
          <p className="text-xs text-error">
            Could not load your saved profile. Refresh before saving.
          </p>
        )}

        <form onSubmit={handleUpdate} className="space-y-4 pt-4 border-t border-base-200">
          <Field id="email" label="Email Address (Read-only)" icon={Mail} type="email" readOnly value={user?.email || ""} />
          <Field {...bind("name")} label="Full Name *" icon={User} required />
          <Field {...bind("photoURL")} label="Profile Picture URL" icon={Image} type="url" placeholder="https://example.com/photo.jpg" />
          <Field {...bind("phone")} label="Phone Number" icon={Phone} type="tel" placeholder="01XXXXXXXXX" />

          {role === "tutor" && (
            <>
              <Field {...bind("qualifications")} label="Qualifications" placeholder="e.g. B.Sc in Civil Engineering, BUET" />
              <Field {...bind("experience")} label="Teaching Experience" placeholder="e.g. 4 years, SSC and HSC Math" />
              <Field {...bind("subjects")} label="Subjects (comma separated)" placeholder="Higher Math, Physics" />
              <Field {...bind("about")} label="Bio" textarea rows={4} />
            </>
          )}

          <button
            type="submit"
            disabled={isUpdating || isError}
            className="btn btn-primary btn-sm rounded-xl font-bold gap-2 text-xs"
          >
            {isUpdating ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Profile Settings
          </button>
        </form>
      </div>
    </div>
  );
};
export default ProfileSettings;