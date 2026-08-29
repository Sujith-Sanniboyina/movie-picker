/**
 * 
 * This component provides a simple rating interface with a dropdown select and submit button.
 * It handles the entire rating process including user selection, API submission, loading states, and error handling
 * 
 */

import { useState } from "react";
import { submitRating } from "../services/api";

export default function RatingInput({ tmdbId, onRated }) {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!value) return;

    setSubmitting(true);
    setError(null);
    try {
      const result = await submitRating(tmdbId, Number(value));
      setSubmitted(true);
      onRated(result); // let the parent update the average shown on the card
    } catch (err) {
      setError("Couldn't submit rating. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return <p className="rating-thanks">Thanks for rating this ({value}/10)!</p>;
  }

  return (
    <form className="rating-input" onSubmit={handleSubmit}>
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={submitting}
      >
        <option value="">Rate it...</option>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <button type="submit" disabled={!value || submitting}>
        {submitting ? "Saving..." : "Submit"}
      </button>
      {error && <span className="rating-error">{error}</span>}
    </form>
  );
}