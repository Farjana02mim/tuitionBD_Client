import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { ArrowLeft, GraduationCap, Briefcase } from "lucide-react";
import { useAxiosSecure } from "../../../hooks/useAxiosSecure";
import { LoadingSpinner } from "../../../components/Shared/LoadingSpinner";

const showError = (title) => (error) =>
  Swal.fire({
    icon: "error",
    title,
    text: error.response?.data?.message || error.message,
  });

export const TuitionApplications = () => {
  const { id } = useParams();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const queryKey = ["tuitionApplications", id];

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: async () =>
      (await axiosSecure.get(`/tuitions/${id}/applications`)).data,
  });

  const hire = useMutation({
    mutationFn: async (applicationId) =>
      (await axiosSecure.post("/create-checkout-session", { applicationId })).data,
    onSuccess: ({ url }) => window.location.assign(url),
    onError: showError("Payment could not start"),
  });

  const reject = useMutation({
    mutationFn: (applicationId) =>
      axiosSecure.patch(`/applications/${applicationId}/reject`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    onError: showError("Reject failed"),
  });

  const confirmReject = async (app) => {
    const result = await Swal.fire({
      title: `Reject ${app.tutorName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, reject",
    });
    if (result.isConfirmed) reject.mutate(app._id);
  };

  if (isLoading) return <LoadingSpinner text="Loading applicants..." />;

  const applications = data?.data || [];
  const tuition = data?.tuition;

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/student/my-tuitions"
        className="inline-flex items-center gap-2 text-xs font-bold text-base-content/60 hover:text-primary"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Tuitions
      </Link>

      <div className="border-b border-base-200 pb-4">
        <h1 className="text-2xl font-black">Applicants</h1>
        {tuition && (
          <p className="text-xs text-base-content/60 mt-1">
            {tuition.subject} · Class {tuition.class} · ${tuition.budget}/mo
          </p>
        )}
      </div>

      {isError ? (
        <p className="text-sm text-error">Could not load applicants.</p>
      ) : applications.length === 0 ? (
        <p className="text-sm text-base-content/60">No tutor has applied yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="card bg-base-100 border border-base-200 p-6 rounded-3xl space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold">{app.tutorName}</h3>
                  <p className="text-xs text-base-content/60 break-words">
                    {app.tutorEmail}
                  </p>
                </div>
                <span className="badge badge-sm uppercase">{app.status}</span>
              </div>

              <p className="flex gap-2 text-xs">
                <GraduationCap className="w-4 h-4 text-primary shrink-0" />
                {app.qualifications}
              </p>
              <p className="flex gap-2 text-xs">
                <Briefcase className="w-4 h-4 text-primary shrink-0" />
                {app.experience}
              </p>
              <p className="font-black text-primary">${app.expectedSalary}/mo</p>

              {app.status === "pending" && tuition?.status !== "assigned" && (
                <div className="flex gap-2 pt-3 border-t border-base-200">
                  <button
                    onClick={() => hire.mutate(app._id)}
                    disabled={hire.isPending}
                    className="btn btn-primary btn-sm rounded-xl"
                  >
                    Hire & Pay
                  </button>
                  <button
                    onClick={() => confirmReject(app)}
                    disabled={reject.isPending}
                    className="btn btn-ghost btn-sm rounded-xl text-error"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};