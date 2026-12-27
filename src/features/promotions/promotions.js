// Feature: Promotions & vouchers
// Owner: 2418579
// File: promotions.js: Firestore writes & discount calculations for promos and item price cuts
// Data: top-level `promos` collection + `promoPrice` field on vendors/{shopId}/menu/{itemId}

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase.js";

// Returns the active selling price of an item (promoPrice if valid & lower than price)
export function effectivePrice(item) {
  const base = Number(item?.price ?? 0);
  const promo = item?.promoPrice != null ? Number(item.promoPrice) : null;
  if (promo !== null && promo > 0 && promo < base) {
    return promo;
  }
  return base;
}

export function hasPromoPrice(item) {
  return effectivePrice(item) < Number(item?.price ?? 0);
}

// Vendor sets or clears a cut price on a single menu item
export function updateItemPromoPrice(shopId, itemId, promoPrice) {
  const clean =
    promoPrice === "" || promoPrice == null ? null : Number(promoPrice);
  return updateDoc(doc(db, "vendors", shopId, "menu", itemId), {
    promoPrice: clean,
  });
}

// Vendor creates a voucher in the top-level `promos` collection
export function createPromoVoucher({
  shopId,
  vendorName,
  ownerUid,
  code,
  discountType,
  value,
  scope,
  itemIds,
}) {
  return addDoc(collection(db, "promos"), {
    shopId,
    vendorName,
    ownerUid,
    code: code.trim().toUpperCase(),
    discountType, // 'fixed' (RM) or 'percent' (%)
    value: Number(value),
    scope, // 'all' or 'items'
    itemIds: scope === "items" ? itemIds : [],
    active: true,
    createdAt: serverTimestamp(),
  });
}

export function togglePromoActive(promoId, active) {
  return updateDoc(doc(db, "promos", promoId), { active });
}

export function deletePromoVoucher(promoId) {
  return deleteDoc(doc(db, "promos", promoId));
}

// Calculates total RM discount for a cart given a validated promo document
export function calculatePromoDiscount(cart, promo) {
  if (!promo || !promo.active) return 0;

  // Only items belonging to the voucher's vendor are eligible
  const vendorLines = cart.filter(
    (line) => line?.item?.vendorId === promo.shopId,
  );
  if (vendorLines.length === 0) return 0;

  const eligibleLines =
    promo.scope === "items"
      ? vendorLines.filter((line) => promo.itemIds?.includes(line.item.id))
      : vendorLines;

  const eligibleSubtotal = eligibleLines.reduce(
    (sum, line) => sum + effectivePrice(line.item) * line.qty,
    0,
  );

  if (eligibleSubtotal <= 0) return 0;

  if (promo.discountType === "percent") {
    const raw = (eligibleSubtotal * Number(promo.value)) / 100;
    return Math.min(eligibleSubtotal, Number(raw.toFixed(2)));
  }

  // Fixed RM discount cannot exceed the eligible subtotal for that vendor
  return Math.min(eligibleSubtotal, Number(promo.value));
}

// Fires a Firestore write without blocking UI on offline server confirmation
export function enqueuePromoWrite(writePromise, onBackgroundError) {
  Promise.resolve(writePromise).catch((err) => {
    onBackgroundError?.(err);
  });
}
