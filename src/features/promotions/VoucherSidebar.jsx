// Feature: Promotions & vouchers
// Owner: 2418579
// File: VoucherSidebar.jsx: slide-out drawer for vendors to create vouchers

import { useState } from "react";
import { createPromoVoucher, enqueuePromoWrite } from "./promotions.js";

function VoucherSidebar({ open, onClose, vendor, ownerUid, menu }) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("fixed"); // 'fixed' | 'percent'
  const [value, setValue] = useState("");
  const [scope, setScope] = useState("all"); // 'all' | 'items'
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  function toggleItem(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const numVal = Number(value);
    if (code.trim().length < 3) {
      return setError(
        "Voucher code must be at least 3 characters (e.g., MAHALLAH5).",
      );
    }
    if (!(numVal > 0)) {
      return setError("Enter a discount value greater than 0.");
    }
    if (discountType === "percent" && numVal > 100) {
      return setError("Percentage discount cannot exceed 100%.");
    }
    if (scope === "items" && selectedIds.length === 0) {
      return setError("Select at least one menu item for this voucher.");
    }

    setBusy(true);
    try {
      const payload = {
        shopId: vendor.id,
        vendorName: vendor.name,
        ownerUid,
        code,
        discountType,
        value: numVal,
        scope,
        itemIds: selectedIds,
      };

      const write = createPromoVoucher(payload);
      if (navigator.onLine) {
        await write; // online: wait, so a failed save shows its error in the form
      } else {
        // offline: the write only finishes after reconnecting, so don't wait for it
        enqueuePromoWrite(write, (err) => {
          console.error("Failed to sync voucher:", err);
        });
      }

      setCode("");
      setValue("");
      setScope("all");
      setSelectedIds([]);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="promo-drawer-backdrop" onClick={onClose}>
      <aside
        className="promo-drawer"
        aria-label="Create voucher"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="promo-drawer-head">
          <h3>Create Voucher</h3>
          <button
            type="button"
            className="promo-close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="voucher-code">Voucher name / code</label>
          <input
            id="voucher-code"
            placeholder="e.g. JIMAT2, RAMADAN10"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />

          <label htmlFor="voucher-type">Discount type</label>
          <select
            id="voucher-type"
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
          >
            <option value="fixed">Fixed amount (RM)</option>
            <option value="percent">Percentage (%)</option>
          </select>

          <label htmlFor="voucher-value">
            Value ({discountType === "fixed" ? "RM" : "%"})
          </label>
          <input
            id="voucher-value"
            type="number"
            step="0.01"
            min="0.1"
            placeholder={discountType === "fixed" ? "2.00" : "15"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />

          <label>Applies to</label>
          <div className="promo-scope-group">
            <label className={`chip ${scope === "all" ? "on" : ""}`}>
              <input
                type="radio"
                name="scope"
                checked={scope === "all"}
                onChange={() => setScope("all")}
              />
              All items in shop
            </label>
            <label className={`chip ${scope === "items" ? "on" : ""}`}>
              <input
                type="radio"
                name="scope"
                checked={scope === "items"}
                onChange={() => setScope("items")}
              />
              Specific items
            </label>
          </div>

          {scope === "items" && (
            <div className="promo-item-picker">
              <p className="muted">Choose eligible items:</p>
              {menu.length === 0 && (
                <p className="muted">No menu items available.</p>
              )}
              {menu.map((item) => (
                <label key={item.id} className="promo-item-check">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleItem(item.id)}
                  />
                  <span>{item.name}</span>
                  <span className="muted">
                    RM {Number(item.price).toFixed(2)}
                  </span>
                </label>
              ))}
            </div>
          )}

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          <div className="promo-drawer-actions">
            <button type="submit" className="btn" disabled={busy}>
              {busy ? "Creating…" : "Save Voucher"}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}

export default VoucherSidebar;
