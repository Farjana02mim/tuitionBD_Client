import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, MapPin, ArrowRight } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useAxiosSecure } from "../../hooks/useAxiosSecure";
import { BookmarkButton } from "../../components/BookmarkButton";

const SavedCard = ({ type, itemId, item }) => {
  const isTutor = type === "tutor";
  const title = isTutor ? item.name : item.subject;

  return (
    <div className="card bg-base-100 border border-base-200 p-5 rounded-3xl shadow-sm space-y-4 justify-between">
      <div className="flex items-center gap-4">
        {isTutor ? (
          <img
            src={
              item.photoURL ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name || "Tutor")}&background=4329d6&color=fff`
            }
            alt={item.name}
            className="w-14 h-14 rounded-2xl object-cover"
          />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="font-bold truncate">{title}</h3>
          <p className="text-xs text-base-content/60">
            {isTutor ? "Tutor" : `Class ${item.class}`}
          </p>
          {!isTutor && (
            <p className="text-xs text-base-content/60 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {item.location}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-base-200 pt-3">
        <BookmarkButton type={type} itemId={itemId} />
        <Link to={`/${type}s/${itemId}`} className="btn btn-primary btn-sm rounded-xl gap-1">
          View <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export const SavedItems = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["bookmarks", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => (await axiosSecure.get("/bookmarks")).data.data,
  });

  if (isLoading) return <span className="loading loading-spinner" />;

  const groups = [
    { type: "tutor", title: "Saved Tutors", browse: "/tutors" },
    { type: "tuition", title: "Saved Tuitions", browse: "/tuitions" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-black">Saved</h1>
      {isError && <p className="text-sm text-error">Could not load saved items.</p>}

      {!isError &&
        groups.map(({ type, title, browse }) => {
          const items = data.filter((b) => b.type === type);
          return (
            <section key={type} className="space-y-3">
              <h2 className="font-bold text-sm">
                {title} ({items.length})
              </h2>
              {items.length === 0 ? (
                <p className="text-sm text-base-content/60">
                  Nothing saved yet.{" "}
                  <Link to={browse} className="link link-primary">
                    Browse {type}s
                  </Link>
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {items.map((b) => (
                    <SavedCard key={b.itemId} {...b} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
    </div>
  );
};