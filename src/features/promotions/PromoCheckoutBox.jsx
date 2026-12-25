// Feature: Promotions & vouchers
// Owner: 2418579
// File: PromoCheckoutBox.jsx: lets students enter and apply a vendor promo code at checkout
// Used in: src/components/CheckoutForm.jsx

import { useState } from "react";
import { findPromoByCode, isOfflineError } from "./useVendorPromos.js";
import { calculatePromoDiscount } from "./promotions.js";

function PromoCheckoutBox({ cart, appliedPromo, onApplyPromo }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleApply() {
    setError("");
    if (!code.trim()) return;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setError("You're offline");
      return;
    }

    setBusy(true);
    try {
      const result = await findPromoByCode(code);
      if (result.status === "offline") {
        setError("You're offline");
        return;
      }
      if (!result.promo) {
        setError("Invalid or expired voucher code.");
        return;
      }
      const discount = calculatePromoDiscount(cart, result.promo);
      if (discount <= 0) {
        setError(
          `Code ${result.promo.code} does not apply to any items in your cart.`,
        );
        return;
      }
      onApplyPromo(result.promo);
      setCode("");
    } catch (err) {
      setError(isOfflineError(err) ? "You're offline" : err.message);
    } finally {
      setBusy(false);
    }
  }
  // ...rest of component unchanged

  return (
    <div className="promo-checkout-box">
      <label htmlFor="promoCode">Promo / Voucher code</label>
      {appliedPromo ? (
        <div className="promo-applied-bar">
          <span>
            🎟️ <strong>{appliedPromo.code}</strong> applied
          </span>
          <button
            type="button"
            className="link danger"
            onClick={() => onApplyPromo(null)}
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="promo-input-row">
          <input
            id="promoCode"
            placeholder="Enter voucher code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <button
            type="button"
            className="btn btn-small"
            disabled={busy || !code.trim()}
            onClick={handleApply}
          >
            {busy ? "Checking…" : "Apply"}
          </button>
        </div>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default PromoCheckoutBox;
