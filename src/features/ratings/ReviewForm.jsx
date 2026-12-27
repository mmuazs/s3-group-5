// Feature: Ratings and reviews · owner 2414517
import { useState } from "react";
import StarRating from "./StarRating.jsx";
import { submitOrderReview } from "./ratingsService.js";

export default function ReviewForm({ order, user }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

    const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (trimmed.length < 3) {
      setError("Please write a short review (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    setError("");

    const writePromise = submitOrderReview({
      orderId: order.id,
      vendorId: order.vendorId,
      studentUid: user.uid,
      studentName: order.studentName || user.displayName || "Student",
      rating,
      comment: trimmed,
    });

    // Offline: Firestore writes to local cache immediately
    if (!navigator.onLine) {
      writePromise.catch((err) => {
        console.error("Failed to sync offline review:", err);
      });
      setOpen(false);
      setComment("");
      setSubmitting(false);
      return;
    }

    try {
      await writePromise;
      setOpen(false);
      setComment("");
    } catch (err) {
      setError(err.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          marginTop: "0.5rem",
          padding: "0.35rem 0.75rem",
          borderRadius: "6px",
          border: "1px solid #0f766e",
          background: "#f0fdfa",
          color: "#0f766e",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Rate & Review
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        marginTop: "0.75rem",
        padding: "0.75rem",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        background: "#f8fafc",
        display: "grid",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
          Your rating:
        </span>
        <StarRating value={rating} onChange={setRating} />
      </div>

      <textarea
        rows={2}
        maxLength={300}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write a short review after pickup..."
        style={{
          width: "100%",
          padding: "0.5rem",
          borderRadius: "6px",
          border: "1px solid #cbd5e1",
        }}
      />

      {error && (
        <p style={{ color: "#dc2626", fontSize: "0.85rem", margin: 0 }}>
          {error}
        </p>
      )}

      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "0.4rem 0.85rem",
            borderRadius: "6px",
            border: "none",
            background: "#0f766e",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{
            padding: "0.4rem 0.85rem",
            borderRadius: "6px",
            border: "1px solid #cbd5e1",
            background: "#fff",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
