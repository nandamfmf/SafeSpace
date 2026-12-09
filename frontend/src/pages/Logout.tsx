import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../lib/api";

function Logout() {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setError("");
    setIsLoggingOut(true);

    try {
      const response = await fetch(`${API_URL}/api/signout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("We couldn't sign you out. Please try again.");
      }

      navigate("/");
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "We couldn't sign you out. Please try again.",
      );
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[var(--page-bg)] px-5 py-8 text-[var(--page-text)] sm:px-8">
      <section
        aria-labelledby="logout-title"
        className="w-full max-w-[500px] rounded-[2rem] border border-[var(--page-border)] bg-[var(--page-surface)] p-7 shadow-[0_24px_70px_rgba(23,23,19,0.12)] sm:p-10"
      >
        <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6d5dfc]/10 text-[#6d5dfc]" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M10 17l5-5-5-5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 12H3" strokeLinecap="round" />
            <path d="M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" strokeLinecap="round" />
          </svg>
        </div>

        <h1 id="logout-title" className="max-w-[390px] text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl">
          Are you sure you want to exit?
        </h1>
        <p className="mt-4 max-w-[390px] text-base leading-7 text-[var(--page-muted)]">
          You will be signed out of this SafeSpace session.
        </p>

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-[#b42318]/20 bg-[#fff1ee] px-4 py-3 text-sm font-semibold text-[#a33a2f]">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/resultado")}
            disabled={isLoggingOut}
            className="h-12 cursor-pointer rounded-full border border-[var(--page-border)] px-6 text-sm font-bold text-[var(--page-text)] transition hover:border-[#6d5dfc] hover:text-[#6d5dfc] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
          >
            Stay here
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="h-12 cursor-pointer rounded-full bg-[#171713] px-6 text-sm font-bold text-[#f4f0e8] transition hover:-translate-y-0.5 hover:bg-[#6d5dfc] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d5dfc]"
          >
            {isLoggingOut ? "Signing out..." : "Yes, log me out"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default Logout