import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useAxiosSecure } from "../hooks/useAxiosSecure";

export const NotificationBell = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const queryKey = ["notifications", user?.email];

  const { data } = useQuery({
    queryKey,
    enabled: Boolean(user?.email),
    queryFn: async () => (await axiosSecure.get("/notifications")).data,
    refetchInterval: 30000,
  });

  const markRead = useMutation({
    mutationFn: () => axiosSecure.patch("/notifications/read"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  if (!user) return null;

  const toggle = () => {
    if (!open && data?.unread) markRead.mutate();
    setOpen(!open);
  };

  return (
    <div className="relative">
      <button type="button" onClick={toggle} className="btn btn-ghost btn-circle btn-sm" aria-label="Notifications">
        <Bell className="w-5 h-5" />
        {data?.unread > 0 && (
          <span className="badge badge-error badge-xs absolute -top-1 -right-1">{data.unread}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 max-h-96 overflow-y-auto z-50 bg-base-100 border border-base-200 rounded-2xl shadow-xl p-2">
          {!data?.data.length && <p className="text-xs p-3 text-base-content/60">No notifications yet.</p>}
          {data?.data.map((n) => (
            <Link
              key={n._id}
              to={n.link}
              onClick={() => setOpen(false)}
              className="block p-3 rounded-xl text-xs hover:bg-base-200"
            >
              {n.message}
              <span className="block text-[10px] text-base-content/50 mt-1">
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};