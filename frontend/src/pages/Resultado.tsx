import {useState, useEffect, type FormEvent} from 'react'
import { API_URL } from "../lib/api";

type User = {
  id: number;
  name: string;
  email: string;
}

const Resultado = () => {

  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [messages, setMessages] = useState<string[]>([]);
  const [responses, setResponses] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading) return;

    setIsLoading(true);
    setMessage("");

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 120000);

    try {
      const result = await fetch(`${API_URL}/api/gemini`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ message: trimmedMessage}),
        credentials: "include",
        signal: controller.signal,
      })

      clearTimeout(timeoutId);

      const contentType = result.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await result.json() : null;

      if(!result.ok){
        throw new Error(data?.error || "Wasn't able to get a response from the AI.");
      }

      setMessages(prevMessages => [...prevMessages, trimmedMessage]);

      setResponses(prevResponses => [...prevResponses, data.response || "AI didn't return a response."]);

    } catch (error) {
      setError(error instanceof Error ? error.message : "An unexpected error occurred.");
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isActive = true;

    async function loadSession() {
      try{
        const [userResponse, sessionResponse] = await Promise.all([
          fetch(`${API_URL}/api/me`, { credentials: "include" }),
          fetch(`${API_URL}/api/sessions/current`, {
            method: "POST",
            credentials: "include",
          }),
        ]);

        const userData = await userResponse.json();
        const sessionData = await sessionResponse.json();

        if (!userResponse.ok || !sessionResponse.ok) {
          throw new Error(sessionData.error || userData.error || "Could not load your conversation.");
        }

        if (isActive) {
          setUser(userData.user);
          const turns = Array.isArray(sessionData.turns) ? sessionData.turns : [];
          setMessages(turns.map((turn: { message: string }) => turn.message));
          setResponses(turns.map((turn: { response: string }) => turn.response));
        }
      } catch (error) {
        if (isActive) {
          setError(error instanceof Error ? error.message : "An unexpected error occurred.");
        }
      }
    }

    loadSession();
    return () => {
      isActive = false;
    };
  }, []);

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[var(--page-bg)] text-[var(--page-text)] transition-colors duration-300">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[var(--page-border)] bg-[var(--page-bg)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between sm:h-20">
          <a
            href="/"
            className="text-xl font-black tracking-[-0.04em] text-[var(--page-text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
          >
            Safe<span className="text-[#6d5dfc]">Space.</span>
          </a>

          {user && (
            <div className="flex items-center gap-3">
              <a
                href="/historico"
                className="inline-flex rounded-full border border-[var(--page-border)] bg-[var(--page-card)] px-4 py-2 text-sm font-bold text-[var(--page-text)] transition-colors duration-200 hover:border-[#6d5dfc] hover:text-[#6d5dfc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
              >
                History
              </a>

              <a
                href="/logout"
                className="inline-flex rounded-full border border-[var(--page-border)] bg-[var(--page-card)] px-4 py-2 text-sm font-bold text-[var(--page-text)] transition-colors duration-200 hover:border-[#6d5dfc] hover:text-[#6d5dfc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
              >
                Logout
              </a>

              <div className="hidden flex h-10 w-10 items-center justify-center rounded-full bg-[var(--muted)]  text-sm font-bold uppercase text-[black] sm:inline-flex" aria-label={user.name}>
                {user.name.trim().charAt(0).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </header>

      <div
        className={`mx-auto flex min-h-dvh w-full max-w-[960px] flex-col items-center justify-center ${
          isLoading ? "pb-24 pt-16 sm:pb-40 sm:pt-28" : "pb-36 pt-24 sm:pb-40 sm:pt-28"
        }`}
      >

        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-[#b42318]/15 bg-[#fff1ee] px-4 py-3 text-sm font-semibold text-[#a33a2f]">
            {error}
          </p>
        )}

        {messages.length === 0 && !isLoading ? (
          <section className="flex w-full flex-1 items-center justify-center py-12 text-center">
            <div className="max-w-md">
              <div className="mx-auto mb-6 h-16 w-16 rounded-full border-[14px] border-[#c9ff62] shadow-[0_18px_50px_rgba(201,255,98,0.35)]" aria-hidden="true" />
              <h2 className="text-2xl font-bold tracking-[-0.03em]">A safe place to start</h2>
              <p className="mt-3 leading-7 text-[var(--page-muted)]">
                Share what's on your mind. You don't need to find the perfect words.
              </p>
            </div>
          </section>
        ) : (
          <section className="flex w-full flex-col gap-8 pb-6" aria-label="Conversation">
            {messages.map((item, index) => (
              <article key={index} className="grid gap-4">
                <div className="flex justify-end">
                  <div className="max-w-[82%] rounded-[1.25rem] rounded-br-md bg-[#171713] px-5 py-4 text-[#f4f0e8] shadow-[0_10px_30px_rgba(23,23,19,0.10)] sm:max-w-[70%]">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c9ff62]">You</p>
                    <p className="mt-2 whitespace-pre-wrap leading-7">{item}</p>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[92%] rounded-[1.25rem] rounded-bl-md border border-[var(--page-border)] bg-[var(--page-card)] px-5 py-5 shadow-[0_10px_30px_rgba(23,23,19,0.07)] sm:max-w-[82%]">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d5dfc]">SafeSpace</p>
                    <div className="response-panel mt-3 text-[15px] leading-7 text-[var(--page-muted)]">
                      {responses[index]}
                    </div>
                  </div>
                </div>
              </article>
            ))}

            {isLoading && (
              <div
                className={
                  messages.length === 0
                    ? "pointer-events-none fixed inset-x-0 top-16 bottom-24 z-10 grid place-items-center sm:static sm:flex sm:justify-center"
                    : "flex justify-center"
                }
                role="status"
                aria-label="SafeSpace is responding"
              >
                <div className="flex items-center gap-2 rounded-full border border-[var(--page-border)] bg-[var(--page-card)] px-5 py-4">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#6d5dfc]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#6d5dfc] [animation-delay:120ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#6d5dfc] [animation-delay:240ms]" />
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--page-border)] bg-[var(--page-bg)]/95 px-4 py-4 backdrop-blur-xl sm:px-8 sm:py-5">
        <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-[960px] items-end gap-3">
          <label className="sr-only" htmlFor="chat-message">Your message</label>
          <textarea
            id="chat-message"
            rows={1}
            value={message}
            placeholder="Share what is on your mind..."
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                if (message.trim() && !isLoading) {
                  e.currentTarget.form?.requestSubmit()
                }
              }
            }}
            className="min-h-14 max-h-32 flex-1 resize-none rounded-2xl border border-[var(--page-border)] bg-[var(--page-card)] px-5 py-4 text-base leading-6 text-[var(--page-text)] shadow-[0_10px_30px_rgba(23,23,19,0.06)] outline-none transition duration-200 placeholder:text-[var(--page-muted)] focus:border-[#6d5dfc] focus:ring-4 focus:ring-[#6d5dfc]/10"
          />
          <button
            type="submit"
            disabled={isLoading || !message.trim()}
            className="h-14 shrink-0 cursor-pointer rounded-2xl bg-[#171713] px-5 text-sm font-bold text-[#f4f0e8] transition duration-200 hover:-translate-y-0.5 hover:bg-[#6d5dfc] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc] sm:px-7"
          >
            {isLoading ? "Sending" : "Send"}
          </button>
        </form>
      </div>
    </main>
  )
}

export default Resultado