import { useEffect, useState } from "react";
import { API_URL } from "../lib/api";

type ConversationTurn = {
  id: number;
  message: string;
  response: string;
  created_at: string;
};

type ConversationSession = {
  id: string;
  title: string | null;
  created_at: string;
  turns: ConversationTurn[];
};

const Historico = () => {
  const [sessions, setSessions] = useState<ConversationSession[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/conversations`, { credentials: "include" })
      .then(async (result) => {
        const contentType = result.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          throw new Error(
            `The API returned HTML instead of JSON (HTTP ${result.status}). Check the API URL or the deployment proxy.`,
          );
        }

        const data = await result.json();
        if (!result.ok) {
          throw new Error(data.error || "Could not load conversation history.");
        }
        setSessions(Array.isArray(data.sessions) ? data.sessions : []);
      })
      .catch((requestError: unknown) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load conversation history.",
        );
      });
  }, []);

  return (
    <main className="min-h-dvh w-full text-[var(--page-text)] transition-colors duration-300">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[#171713]/10 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-5 sm:h-20 sm:px-8 lg:px-14">
          <a
            href="/"
            className="text-xl font-black tracking-[-0.04em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
          >
            Safe<span className="text-[#6d5dfc]">Space.</span>
          </a>

          <a
            href="/resultado"
            className="rounded-full border border-[#171713]/15 px-4 py-2 text-sm font-bold transition-colors duration-200 hover:border-[#6d5dfc] hover:text-[#6d5dfc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
          >
            Continue current session
          </a>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[960px] px-5 pb-16 pt-28 sm:px-8 sm:pt-32 lg:px-14">
        <section className="mb-10 border-b border-[#171713]/10 pb-8">

          <div className="mt-3 flex items-end justify-between gap-6">
            {sessions.length > 0 && (
              <p className="shrink-0 rounded-full bg-[#171713] px-4 py-2 text-sm font-bold text-[#c9ff62]">
                {sessions.length}{" "}
                {sessions.length === 1 ? "entry" : "entries"}
              </p>
            )}
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-[#b42318]/15 bg-[#fff1ee] px-5 py-4 text-sm font-semibold text-[#a33a2f]"
          >
            {error}
          </p>
        )}

        {!error && sessions.length === 0 && (
          <section className="flex flex-col min-h-[420px] items-center justify-center text-center">
            <div className="max-w-md">
              <div
                className="mx-auto mt-8 mb-8 h-16 w-16 rounded-full border-[14px] border-[#c9ff62] shadow-[0_18px_50px_rgba(201,255,98,0.35)]"
                aria-hidden="true"
              />
              <h2 className="text-2xl font-bold tracking-[-0.03em]">
                No conversations yet
              </h2>
              <p className="mt-3 leading-7 text-var(--text)">
                Your completed conversations will appear here.
              </p>
              <a
                href="/resultado"
                className="mt-7 inline-flex h-12 items-center justify-center rounded-full bg-[#171713] px-6 text-sm font-bold text-[#f4f0e8] transition duration-200 hover:-translate-y-0.5 hover:bg-[#6d5dfc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
              >
                Start a conversation
              </a>
            </div>
          </section>
        )}

        {sessions.length > 0 && (
          <section className="flex flex-col gap-5" aria-label="Conversation history">
            {sessions.map((session) => (
              <article
                key={session.id}
                className="overflow-hidden rounded-[1.5rem] border border-[#171713]/10 bg-[#fffdf7] shadow-[0_12px_40px_rgba(23,23,19,0.06)]"
              >
                <div className="flex items-center justify-between border-b border-[#171713]/10 px-5 py-4 sm:px-7">
                  <p className="max-w-[55%] truncate text-xs font-bold uppercase tracking-[0.14em] text-[#6d5dfc]">
                    {session.title || "Conversation"}
                  </p>
                  <time
                    dateTime={session.created_at}
                    className="text-xs font-semibold text-[#85857d] sm:text-sm"
                  >
                    {new Date(session.created_at).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </div>

                <div className="grid gap-6 px-5 py-6 sm:px-7">
                  {session.turns.map((turn) => (
                    <div key={turn.id} className="grid gap-3">
                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-[1.25rem] rounded-br-md bg-[#171713] px-5 py-4 text-[#f4f0e8] sm:max-w-[72%]">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c9ff62]">
                            You
                          </p>
                          <p className="mt-2 whitespace-pre-wrap leading-7">
                            {turn.message}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start">
                        <div className="max-w-[92%] rounded-[1.25rem] rounded-bl-md border border-[#171713]/10 bg-[#f4f0e8] px-5 py-5 text-[#4f4f46] sm:max-w-[82%]">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d5dfc]">
                            SafeSpace
                          </p>
                          <p className="response-panel mt-3 whitespace-pre-wrap leading-7">
                            {turn.response}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
};

export default Historico;