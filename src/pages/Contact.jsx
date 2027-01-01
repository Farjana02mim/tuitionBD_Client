import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Mail, Phone, MapPin, Send, HelpCircle } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app";

// Apnar ashol tottho din. Faka rakhle oi item dekhabe na.
const CHANNELS = [
  { icon: Mail, label: "Email Support", value: "support@tuitiondesk.com" },
  { icon: Phone, label: "Phone", value: "" },
  { icon: MapPin, label: "Address", value: "" },
];

const FAQS = [
  {
    q: "Who can see my tuition post?",
    a: "Tutors can see it after an admin approves it.",
  },
  {
    q: "When is payment charged?",
    a: "You pay through Stripe only when you hire an applicant.",
  },
];

const EMPTY = { name: "", email: "", subject: "", message: "" };

const Field = ({ id, label, textarea, ...props }) => {
  const Tag = textarea ? "textarea" : "input";
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-bold">
        {label}
      </label>
      <Tag
        id={id}
        required
        className={`${textarea ? "textarea rounded-2xl" : "input input-sm rounded-xl"} w-full text-xs`}
        {...props}
      />
    </div>
  );
};

export const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [isSending, setIsSending] = useState(false);

  const bind = (id) => ({
    id,
    value: form[id],
    onChange: (e) => setForm((prev) => ({ ...prev, [id]: e.target.value })),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    try {
      await axios.post(`${API_URL}/contact`, form);
      setForm(EMPTY);
      Swal.fire({
        icon: "success",
        title: "Message Received!",
        text: "Thank you for reaching out.",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Message not sent",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-black text-base-content tracking-tight">
          Get in Touch with Our Team
        </h1>
        <p className="text-sm text-base-content/60">
          Questions about tuition posts, tutor applications or payments? Send us
          a message.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="card bg-base-100 border border-base-200 p-6 rounded-3xl space-y-4 shadow-sm">
            <h2 className="font-bold text-base">Contact Channels</h2>
            {CHANNELS.filter((c) => c.value).map(
              ({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-start gap-3 p-3 bg-base-200/40 rounded-2xl text-xs"
                >
                  <Icon className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <span className="font-bold block">{label}</span>
                    <span className="text-base-content/70">{value}</span>
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="card bg-base-100 border border-base-200 p-6 rounded-3xl space-y-3 shadow-sm">
            <h2 className="flex items-center gap-2 font-bold text-sm">
              <HelpCircle className="w-4 h-4 text-primary" />
              Frequently Asked Questions
            </h2>
            {FAQS.map(({ q, a }) => (
              <p key={q} className="text-xs text-base-content/70">
                <strong className="text-base-content">{q}</strong> {a}
              </p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="card bg-base-100 border border-base-200 p-8 rounded-3xl shadow-sm space-y-6">
            <h2 className="font-bold text-lg">Send Us a Direct Message</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  {...bind("name")}
                  label="Your Name *"
                  placeholder="Your name"
                  maxLength={100}
                />
                <Field
                  {...bind("email")}
                  label="Your Email *"
                  type="email"
                  placeholder="you@example.com"
                  maxLength={150}
                />
              </div>
              <Field
                {...bind("subject")}
                label="Subject *"
                placeholder="e.g. Question about my application"
                maxLength={150}
              />
              <Field
                {...bind("message")}
                label="Message / Details *"
                textarea
                rows={5}
                placeholder="Type your message here..."
                maxLength={2000}
              />

              <button
                type="submit"
                disabled={isSending}
                className="btn btn-primary btn-sm rounded-xl font-bold gap-2 text-xs"
              >
                {isSending ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
