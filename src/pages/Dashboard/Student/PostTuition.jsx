import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import { useAuth } from "../../../hooks/useAuth";
import Swal from "sweetalert2";
import { BookOpen, MapPin, DollarSign, Calendar, FileText, Send } from "lucide-react";

const Field = ({ id, label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="text-xs font-bold">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-4 h-4 text-base-content/40 pointer-events-none" />
      )}
      <input
        id={id}
        className={`input input-sm w-full text-xs rounded-xl ${Icon ? "pl-10" : ""}`}
        {...props}
      />
    </div>
  </div>
);

const EMPTY = {
  subject: "",
  studentClass: "",
  location: "",
  budget: "",
  schedule: "",
  description: "",
};

export const PostTuition = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prev) => ({ ...prev, [id]: value }));
  };

  const bind = (id) => ({ id, value: form[id], onChange: handleChange });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      subject: form.subject.trim(),
      class: form.studentClass.trim(),
      location: form.location.trim(),
      budget: Number(form.budget),
      schedule: form.schedule.trim() || "Flexible",
      description: form.description.trim(),
    };

    if (!payload.subject || !payload.class || !payload.location || !(payload.budget > 0)) {
      Swal.fire({
        icon: "warning",
        title: "Missing Required Fields",
        text: "Please fill in Subject, Class, Location, and Budget.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await user?.getIdToken();
      await axiosSecure.post("/tuitions", payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      Swal.fire({
        icon: "success",
        title: "Tuition Posted!",
        text: "Your post will be visible to tutors after admin approval.",
        timer: 2000,
        showConfirmButton: false,
      });
      navigate("/dashboard/student/my-tuitions");
    } catch (error) {
      console.error("Post tuition error:", error);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-base-200 pb-4">
        <h1 className="text-2xl font-black text-base-content tracking-tight">
          Post New Tuition Requirement
        </h1>
        <p className="text-xs text-base-content/60 mt-1">
          Provide complete details about the subject, class and schedule so
          tutors can apply.
        </p>
      </div>

      <div className="card bg-base-100 border border-base-200 p-6 md:p-8 rounded-3xl shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              {...bind("subject")}
              label="Subject / Topic *"
              icon={BookOpen}
              required
              placeholder="e.g. Higher Mathematics, Physics"
            />
            <Field
              {...bind("studentClass")}
              label="Class / Grade Level *"
              required
              placeholder="e.g. Grade 10 / O-Level / College"
            />
            <Field
              {...bind("location")}
              label="Location / Mode *"
              icon={MapPin}
              required
              placeholder="e.g. Online (Zoom) / Dhanmondi, Dhaka"
            />
            <Field
              {...bind("budget")}
              label="Monthly Budget (USD) *"
              icon={DollarSign}
              type="number"
              min="1"
              required
              placeholder="e.g. 50"
            />
          </div>

          <Field
            {...bind("schedule")}
            label="Preferred Schedule / Days"
            icon={Calendar}
            placeholder="e.g. 3 Days/Week (Sun, Tue, Thu after 6 PM)"
          />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="description" className="text-xs font-bold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-primary" />
                Description / Details
              </label>
              <span className="text-[10px] text-base-content/50">Optional</span>
            </div>
            <textarea
              {...bind("description")}
              rows={4}
              placeholder="e.g. Needs help with calculus and mechanics; preparing for exams..."
              className="textarea w-full text-xs rounded-2xl focus:textarea-primary"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-block rounded-xl font-bold text-sm gap-2 shadow-md shadow-primary/20"
          >
            {isSubmitting ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isSubmitting ? "Posting..." : "Submit Tuition Post"}
          </button>
        </form>
      </div>
    </div>
  );
};
export default PostTuition;