// Feature: Promotions & vouchers
// Owner: 2418579
// File: PromoCheckoutBox.jsx: lets students enter and apply a vendor promo code at checkout
// Used in: src/components/CheckoutForm.jsx

import { useState } from "react";
import { findPromoByCode } from "./useVendorPromos.js";
import { calculatePromoDiscount } from "./promotions.js";

function PromoCheckoutBox({ cart, appliedPromo, onApplyPromo }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleApply() {
    setError("");
    if (!code.trim()) return;
    setBusy(true);
    try {
      const promo = await findPromoByCode(code);
      if (!promo) {
        setError("Invalid or expired voucher code.");
        return;
      }
      const discount = calculatePromoDiscount(cart, promo);
      if (discount <= 0) {
        setError(
          `Code ${promo.code} does not apply to any items in your cart.`,
        );
        return;
      }
      onApplyPromo(promo);
      setCode("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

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
