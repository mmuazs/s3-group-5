// Feature: ratings owner 2414517
import { useState } from "react";

export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = "1.1rem",
}) {
  const [hovered, setHovered] = useState(0);
  const activeValue = !readOnly && hovered > 0 ? hovered : value;

  return (
    <div
      style={{ display: "inline-flex", gap: "4px", alignItems: "center" }}
      aria-label={`Rating: ${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= activeValue;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && onChange?.(star)}
            onMouseEnter={() => !readOnly && setHovered(star)}
            onMouseLeave={() => !readOnly && setHovered(0)}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              fontSize: size,
              lineHeight: 1,
              cursor: readOnly ? "default" : "pointer",
              color: filled ? "#f59e0b" : "#cbd5e1",
            }}
            title={
              readOnly ? undefined : `Rate ${star} star${star > 1 ? "s" : ""}`
            }
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
