"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiPostForm } from "@/lib/api";

type Props = {
  productSlug: string;
  productName: string;
};

export function ReviewForm({ productSlug, productName }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [website, setWebsite] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setStartedAt(Date.now());
    const openFromHash = () => {
      if (window.location.hash === "#write-review") {
        setOpen(true);
        setStartedAt(Date.now());
      }
    };
    const onWriteReviewClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('a[href="#write-review"]')) {
        setOpen(true);
        setStartedAt(Date.now());
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", onWriteReviewClick);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("click", onWriteReviewClick);
    };
  }, []);

  function openForm() {
    setOpen(true);
    setStartedAt(Date.now());
    window.history.replaceState(null, "", "#write-review");
    requestAnimationFrame(() => {
      document.getElementById("write-review")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("name", name.trim());
      form.append("rating", String(rating));
      form.append("comment", comment.trim());
      form.append("website", website);
      form.append("form_started_at", String(startedAt));
      if (photo) form.append("image", photo);
      await apiPostForm<{ success: boolean }>(
        `/products/${encodeURIComponent(productSlug)}/reviews/`,
        form,
      );
      setDone(true);
      setName("");
      setRating(5);
      setComment("");
      setPhoto(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit review. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <p
        id="write-review"
        className="mt-8 border border-[var(--gold)]/30 bg-[color-mix(in_srgb,var(--gold)_8%,transparent)] px-4 py-3 text-sm text-[var(--muted)]"
      >
        Thank you. Your review will appear here after admin approval.
      </p>
    );
  }

  return (
    <div id="write-review" className="mt-8">
      {!open ? (
        <button type="button" className="btn-gold" onClick={openForm}>
          Write a review
        </button>
      ) : (
        <form
          onSubmit={onSubmit}
          className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <p className="text-[11px] tracking-[0.16em] text-[var(--gold)] uppercase">
            Write a review for {productName}
          </p>
          <p className="text-xs text-[var(--muted)]">
            Reviews are published after admin approval.
          </p>
          <label className="block">
            <span className="mb-1.5 block text-[11px] tracking-[0.16em] text-[var(--muted)] uppercase">
              Name
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Your name"
            />
          </label>
          <fieldset>
            <legend className="mb-1.5 text-[11px] tracking-[0.16em] text-[var(--muted)] uppercase">
              Rating
            </legend>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`h-10 w-10 text-lg ${
                    n <= rating ? "text-[var(--gold)]" : "text-[var(--muted)]"
                  }`}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                >
                  ★
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1.5 block text-[11px] tracking-[0.16em] text-[var(--muted)] uppercase">
              Comment
            </span>
            <textarea
              required
              minLength={10}
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="input-field resize-none"
              placeholder="Share your experience with this fragrance…"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] tracking-[0.16em] text-[var(--muted)] uppercase">
              Photo (optional)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="input-field file:mr-3 file:border-0 file:bg-transparent file:text-sm file:text-[var(--gold)]"
            />
          </label>
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
          </div>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <button type="submit" className="btn-gold" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit review"}
          </button>
        </form>
      )}
    </div>
  );
}
