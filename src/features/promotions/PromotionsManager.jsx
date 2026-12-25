// Feature: Promotions & vouchers
// Owner: 2418579
// File: PromotionsManager.jsx: vendor dashboard UI for item price cuts + vouchers
// Used in: src/pages/DashboardPage.jsx

import { useState } from "react";
import { useShopMenu } from "../allergens/useShopMenu.js";
import { useVendorPromos } from "./useVendorPromos.js";
import {
  updateItemPromoPrice,
  togglePromoActive,
  deletePromoVoucher,
  hasPromoPrice,
  enqueuePromoWrite,
} from "./promotions.js";
import VoucherSidebar from "./VoucherSidebar.jsx";

function ItemPromoRow({ shopId, item }) {
  const [promoInput, setPromoInput] = useState("");
  const [status, setStatus] = useState("");

  const base = Number(item.price);
  const parsed = promoInput === "" ? null : Number(promoInput);
  const isInvalid = parsed !== null && (parsed <= 0 || parsed >= base);

  function handleSave() {
    if (isInvalid) {
      setStatus(`Must be between RM 0.01 and RM ${(base - 0.01).toFixed(2)}`);
      return;
    }
    const nextValue = promoInput;
    const isRemoving = nextValue === "";
    const offline = typeof navigator !== "undefined" && !navigator.onLine;

    setPromoInput("");
    setStatus(
      offline
        ? isRemoving
          ? "Queued removal (offline)"
          : "Saved locally (syncs when online)"
        : isRemoving
          ? "Promo removed"
          : "Promo saved ✓",
    );

    enqueuePromoWrite(
      updateItemPromoPrice(shopId, item.id, nextValue),
      (err) => {
        setStatus(`Error: ${err.message}`);
      },
    );
  }

  function handleClear() {
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    setPromoInput("");
    setStatus(offline ? "Queued removal (offline)" : "Promo removed");

    enqueuePromoWrite(updateItemPromoPrice(shopId, item.id, null), (err) => {
      setStatus(`Error: ${err.message}`);
    });
  }

  return (
    <li className="ae-row">
      <div className="ae-top">
        <div>
          <p className="cart-name">{item.name}</p>
          <p className="muted">
            Original: RM {base.toFixed(2)}
            {hasPromoPrice(item) && (
              <span className="promo-pill">
                {" "}
                → Now RM {Number(item.promoPrice).toFixed(2)}
              </span>
            )}
          </p>
        </div>

        <div className="promo-price-controls">
          <input
            type="number"
            step="0.10"
            min="0.10"
            placeholder="Cut price (RM)"
            value={promoInput}
            onChange={(e) => {
              setStatus("");
              setPromoInput(e.target.value);
            }}
            aria-label={`Promo price for ${item.name}`}
          />
          <button type="button" className="btn btn-small" onClick={handleSave}>
            Apply
          </button>
          {hasPromoPrice(item) && (
            <button type="button" className="link danger" onClick={handleClear}>
              Clear
            </button>
          )}
        </div>
      </div>
      {status && <p className="muted">{status}</p>}
    </li>
  );
}

function PromotionsManager({ vendor, ownerUid }) {
  const { menu, loading: menuLoading } = useShopMenu(vendor.id);
  const { promos, loading: promosLoading } = useVendorPromos(vendor.id);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <section className="card allergen-editor">
      <div className="row">
        <div>
          <h3>🏷️ Promotions & Vouchers</h3>
          <p className="muted">
            Set direct price cuts on menu items or create checkout voucher
            codes.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-small"
          onClick={() => setSidebarOpen(true)}
        >
          + Create Voucher
        </button>
      </div>

      {/* Active Vouchers List */}
      <div className="promo-subsection">
        <h4>Your Vouchers</h4>
        {promosLoading && <p className="muted">Loading vouchers…</p>}
        {!promosLoading && promos.length === 0 && (
          <p className="muted">
            No vouchers created yet. Click "+ Create Voucher" to add one.
          </p>
        )}
        <ul className="ae-list">
          {promos.map((p) => (
            <li key={p.id} className="ae-row row">
              <div>
                <span className="promo-code-badge">{p.code}</span>{" "}
                <strong>
                  {p.discountType === "fixed"
                    ? `RM ${Number(p.value).toFixed(2)} OFF`
                    : `${p.value}% OFF`}
                </strong>
                <p className="muted">
                  Applies to:{" "}
                  {p.scope === "all"
                    ? "All menu items"
                    : `${p.itemIds?.length ?? 0} selected item(s)`}
                </p>
              </div>
              <div className="promo-price-controls">
                <label className="muted">
                  <input
                    type="checkbox"
                    checked={p.active}
                    onChange={(e) =>
                      enqueuePromoWrite(
                        togglePromoActive(p.id, e.target.checked),
                      )
                    }
                  />{" "}
                  Active
                </label>
                <button
                  type="button"
                  className="link danger"
                  onClick={() => enqueuePromoWrite(deletePromoVoucher(p.id))}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Item Price Cuts */}
      <div className="promo-subsection">
        <h4>Item Price Cuts</h4>
        {menuLoading && <p className="muted">Loading menu…</p>}
        <ul className="ae-list">
          {menu.map((item) => (
            <ItemPromoRow key={item.id} shopId={vendor.id} item={item} />
          ))}
        </ul>
      </div>

      <VoucherSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        vendor={vendor}
        ownerUid={ownerUid}
        menu={menu}
      />
    </section>
  );
}

export default PromotionsManager;
