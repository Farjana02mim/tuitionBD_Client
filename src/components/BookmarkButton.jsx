import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useAxiosSecure } from "../hooks/useAxiosSecure";

export const BookmarkButton = ({ type, itemId }) => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const queryKey = ["bookmarks", user?.email];

  const { data = [] } = useQuery({
    queryKey,
    enabled: Boolean(user?.email),
    queryFn: async () => (await axiosSecure.get("/bookmarks")).data.data,
  });

  const toggle = useMutation({
    mutationFn: () => axiosSecure.post("/bookmarks", { type, itemId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  if (!user) return null;
  const saved = data.some((b) => b.itemId === itemId);

  return (
    <button
      type="button"
      onClick={() => toggle.mutate()}
      disabled={toggle.isPending}
      className="btn btn-ghost btn-sm gap-1"
      aria-pressed={saved}
    >
      <Bookmark
        className={`w-4 h-4 ${saved ? "fill-primary text-primary" : ""}`}
      />
      {saved ? "Saved" : "Save"}
    </button>
  );
};
