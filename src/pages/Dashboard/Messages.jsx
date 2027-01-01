import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { Send } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useAxiosSecure } from "../../hooks/useAxiosSecure";

const Avatar = ({ person }) => (
  <img
    src={
      person.photoURL ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name || "User")}&background=4329d6&color=fff`
    }
    alt={person.name}
    className="w-10 h-10 rounded-full object-cover shrink-0"
  />
);

export const Messages = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState("");
  const { data: contacts = [] } = useQuery({
    queryKey: ["chatContacts", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => (await axiosSecure.get("/chat-contacts")).data.data,
  });

  // kono contact select na thakle prothom-ta khulbe
  const other = params.get("with") || contacts[0]?.email;
  const chatKey = ["chat", user?.email, other];

  const { data: messages = [] } = useQuery({
    queryKey: chatKey,
    enabled: Boolean(user?.email && other),
    queryFn: async () =>
      (await axiosSecure.get(`/chats/${encodeURIComponent(other)}`)).data.data,
    refetchInterval: 4000,
  });

  const send = useMutation({
    mutationFn: () => axiosSecure.post("/chats", { to: other, text }),
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({ queryKey: chatKey });
    },
    onError: (e) => Swal.fire("Not sent", e.response?.data?.message || e.message, "error"),
  });

  const activeContact = contacts.find((c) => c.email === other);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) send.mutate();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">Messages</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-base-100 border border-base-200 rounded-2xl p-2 space-y-1">
          {contacts.length === 0 && (
            <p className="text-xs p-3 text-base-content/60">
              Contacts appear after a tutor applies to a tuition.
            </p>
          )}
          {contacts.map((c) => (
            <button
              key={c.email}
              type="button"
              onClick={() => setParams({ with: c.email })}
              className={`w-full flex items-center gap-3 text-left p-3 rounded-xl text-sm font-bold ${
                c.email === other ? "bg-primary text-primary-content" : "hover:bg-base-200"
              }`}
            >
              <Avatar person={c} />
              <span className="min-w-0">
                <span className="block truncate">{c.name}</span>
                <span className="block truncate text-[11px] font-normal opacity-60">{c.email}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="md:col-span-2 bg-base-100 border border-base-200 rounded-2xl p-4 flex flex-col gap-3 h-[60vh]">
          {!other ? (
            <p className="m-auto text-sm text-base-content/60">Select a contact</p>
          ) : (
            <>
              {activeContact && (
                <div className="flex items-center gap-3 border-b border-base-200 pb-3">
                  <Avatar person={activeContact} />
                  <span className="font-bold text-sm">{activeContact.name}</span>
                </div>
              )}
              <div className="flex-1 overflow-y-auto flex flex-col-reverse">
                <div>
                  {messages.map((m) => (
                    <div
                      key={m._id}
                      className={`chat ${m.to === other ? "chat-end" : "chat-start"}`}
                    >
                      <div className={`chat-bubble text-sm break-words ${m.to === other ? "chat-bubble-primary" : ""}`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={1000}
                  placeholder="Type a message"
                  className="input input-sm flex-1 rounded-xl"
                />
                <button type="submit" disabled={send.isPending} className="btn btn-primary btn-sm" aria-label="Send">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};