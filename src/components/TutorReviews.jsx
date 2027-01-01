import { useState } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { Star } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useRole } from "../hooks/useRole";
import { useAxiosSecure } from "../hooks/useAxiosSecure";

const API_URL =
  import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app";

const Stars = ({ value, onPick }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        disabled={!onPick}
        onClick={() => onPick(n)}
        aria-label={`${n} star`}
      >
        <Star
          className={`w-4 h-4 text-amber-500 ${n <= Math.round(value) ? "fill-amber-500" : ""}`}
        />
      </button>
    ))}
  </div>
);

export const TutorReviews = ({ tutorId }) => {
  const { user } = useAuth();
  const [role] = useRole();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const queryKey = ["reviews", tutorId];

  const { data } = useQuery({
    queryKey,
    queryFn: async () =>
      (await axios.get(`${API_URL}/tutors/${tutorId}/reviews`)).data,
  });

  const save = useMutation({
    mutationFn: () =>
      axiosSecure.post(`/tutors/${tutorId}/reviews`, { rating, comment }),
    onSuccess: () => {
      setComment("");
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (e) =>
      Swal.fire(
        "Review not saved",
        e.response?.data?.message || e.message,
        "error",
      ),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="font-bold text-sm">Reviews</h3>
        {data?.count > 0 && (
          <>
            <Stars value={data.average} />
            <span className="text-xs">
              {data.average.toFixed(1)} ({data.count})
            </span>
          </>
        )}
      </div>

      {user && role === "student" && (
        <div className="space-y-2">
          <Stars value={rating} onPick={setRating} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            placeholder="Share your experience"
            className="textarea w-full text-xs rounded-2xl"
          />
          <button
            type="button"
            onClick={() => save.mutate()}
            disabled={save.isPending}
            className="btn btn-primary btn-sm"
          >
            Submit Review
          </button>
        </div>
      )}

      {data?.count === 0 && (
        <p className="text-xs text-base-content/60">No reviews yet.</p>
      )}
      {data?.data.map((r) => (
        <div key={r._id} className="bg-base-200/40 rounded-2xl p-4 space-y-1">
          <Stars value={r.rating} />
          <p className="text-xs">{r.comment}</p>
          <p className="text-[10px] text-base-content/50">{r.studentName}</p>
        </div>
      ))}
    </div>
  );
};
