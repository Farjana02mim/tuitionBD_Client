import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { CalendarPlus, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useRole } from "../../hooks/useRole";
import { useAxiosSecure } from "../../hooks/useAxiosSecure";

const stamp = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");

const googleLink = (c) => {
  const start = new Date(c.startsAt);
  const end = new Date(start.getTime() + c.duration * 60000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${c.subject} class`,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: c.note || "",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
};

const EMPTY = { tuitionId: "", startsAt: "", duration: 60, note: "" };

export const Classes = () => {
  const { user } = useAuth();
  const [role] = useRole();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const queryKey = ["classes", user?.email];

  const { data: classes = [], isLoading } = useQuery({
    queryKey,
    enabled: Boolean(user?.email),
    queryFn: async () => (await axiosSecure.get("/classes")).data.data,
  });

  const { data: tuitions = [] } = useQuery({
    queryKey: ["ongoingForClasses", user?.email],
    enabled: role === "tutor",
    queryFn: async () => (await axiosSecure.get("/my-ongoing-tuitions")).data.data,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const onError = (e) => Swal.fire("Failed", e.response?.data?.message || e.message, "error");

  const add = useMutation({
    mutationFn: () =>
      axiosSecure.post("/classes", { ...form, startsAt: new Date(form.startsAt).toISOString() }),
    onSuccess: () => {
      setForm(EMPTY);
      refresh();
    },
    onError,
  });

  const remove = useMutation({
    mutationFn: (id) => axiosSecure.delete(`/classes/${id}`),
    onSuccess: refresh,
    onError,
  });

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm((prev) => ({ ...prev, [name]: e.target.value })),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black">Class Calendar</h1>

      {role === "tutor" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate();
          }}
          className="bg-base-100 border border-base-200 rounded-2xl p-4 grid sm:grid-cols-2 gap-3"
        >
          <select {...bind("tuitionId")} required className="select select-sm w-full">
            <option value="">Select tuition</option>
            {tuitions
              .filter((t) => t.status === "assigned")
              .map((t) => (
                <option key={t._id} value={t._id}>
                  {t.subject} (Class {t.class})
                </option>
              ))}
          </select>
          <input {...bind("startsAt")} type="datetime-local" required className="input input-sm w-full" />
          <input {...bind("duration")} type="number" min="15" max="480" required placeholder="Minutes" className="input input-sm w-full" />
          <input {...bind("note")} placeholder="Note or meeting link" className="input input-sm w-full" />
          <button type="submit" disabled={add.isPending} className="btn btn-primary btn-sm sm:col-span-2">
            Schedule Class
          </button>
        </form>
      )}

      {!isLoading && classes.length === 0 && (
        <p className="text-sm text-base-content/60">No upcoming classes.</p>
      )}

      {classes.map((c) => (
        <div key={c._id} className="bg-base-100 border border-base-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">{c.subject}</h3>
            <p className="text-xs text-base-content/60">
              {new Date(c.startsAt).toLocaleString()} · {c.duration} min
            </p>
            {c.note && <p className="text-xs break-all">{c.note}</p>}
          </div>
          <div className="flex gap-2">
            <a href={googleLink(c)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm gap-1">
              <CalendarPlus className="w-4 h-4" /> Add to Google Calendar
            </a>
            {role === "tutor" && (
              <button type="button" onClick={() => remove.mutate(c._id)} className="btn btn-ghost btn-sm text-error" aria-label="Delete class">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};