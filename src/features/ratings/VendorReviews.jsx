// Feature: Ratings and reviews · owner 2414517
import StarRating from "./StarRating.jsx";
import { useVendorReviews } from "./useRatings.js";

export default function VendorReviews({ vendorId }) {
  const { reviews, average, count, loading, error } =
    useVendorReviews(vendorId);

  if (error)
    return <p className="muted">Unable to load reviews: {String(error)}</p>;
  if (loading) return <p className="muted">Loading reviews...</p>;

  return (
    <section style={{ marginTop: "2rem" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.75rem",
        }}
      >
        <h3 className="section-title" style={{ margin: 0 }}>
          Student reviews
        </h3>
        {count > 0 ? (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <StarRating value={Math.round(average)} readOnly />
            <strong>{average}</strong>
            <span className="muted">({count})</span>
          </div>
        ) : (
          <span className="muted">No reviews yet</span>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="muted">
          No reviews yet. Order and mark as collected to leave the first review.
        </p>
      ) : (
        <ul className="order-list">
          {reviews.map((rev) => (
            <li key={rev.id} className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.25rem",
                }}
              >
                <strong>{rev.studentName || "Student"}</strong>
                <StarRating value={rev.rating} readOnly size="0.95rem" />
              </div>
              <p style={{ margin: 0 }}>{rev.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
