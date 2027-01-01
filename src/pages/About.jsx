import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ShieldCheck, CreditCard, Users, ArrowRight } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app";

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Reviewed Posts",
    text: "An admin approves each tuition post before it appears in the public list.",
  },
  {
    icon: CreditCard,
    title: "Clear Payments",
    text: "Students pay through Stripe checkout only when they hire a tutor.",
  },
  {
    icon: Users,
    title: "Your Choice",
    text: "Compare qualifications, experience and expected salary before hiring.",
  },
];

const useTotal = (path) =>
  useQuery({
    queryKey: ["total", path],
    queryFn: async () =>
      (await axios.get(`${API_URL}${path}?limit=1`)).data.total,
  }).data;

export const About = () => {
  const stats = [
    { label: "Tutors", value: useTotal("/tutors") },
    { label: "Open Tuitions", value: useTotal("/tuitions") },
  ];

  return (
    <div className="space-y-20 pb-20">
      <section className="bg-gradient-to-b from-primary/10 to-base-100 py-16 px-4 md:px-8 border-b border-base-200 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <h1 className="text-4xl sm:text-5xl font-black text-base-content tracking-tight">
            Helping students find the right tutor
          </h1>
          <p className="text-base text-base-content/70 leading-relaxed">
            TuitionDesk connects students who need academic support with tutors
            who love to teach.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-10">
        <h2 className="text-3xl font-extrabold text-center tracking-tight">
          How We Work
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="card bg-base-100 border border-base-200 p-8 rounded-3xl space-y-4 shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg">{title}</h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-base-200/50 py-12 px-4 border-y border-base-200">
        <div className="max-w-2xl mx-auto grid grid-cols-2 gap-8 text-center">
          {stats.map(({ label, value }) => (
            <div key={label} className="space-y-1">
              <div className="text-4xl font-black text-primary">
                {value ?? "–"}
              </div>
              <div className="text-xs text-base-content/60 font-semibold">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
        <h2 className="text-3xl font-black">
          Ready to start learning or teaching?
        </h2>
        <div className="flex justify-center gap-4">
          <Link
            to="/register"
            className="btn btn-primary btn-sm rounded-xl font-bold gap-2"
          >
            Create Free Account <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/tuitions"
            className="btn btn-outline btn-sm rounded-xl font-bold"
          >
            Browse Tuitions
          </Link>
        </div>
      </section>
    </div>
  );
};
