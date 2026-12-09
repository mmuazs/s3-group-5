import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase.js";
import {
  effectivePrice,
  calculatePromoDiscount,
} from "../features/promotions/promotions.js";

export const STATUSES = ["Received", "Preparing", "Ready", "Collected"];

// One order per vendor in the cart, all in a single batch.
export async function placeOrders(user, cart, details) {
  const byVendor = new Map();
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? [];
    byVendor.set(line.item.vendorId, [...lines, line]);
  }
  const batch = writeBatch(db);
  for (const [vendorId, lines] of byVendor) {
    const subtotal = lines.reduce(
      (sum, { item, qty }) => sum + effectivePrice(item) * qty,
      0,
    );
    const promoDiscount =
      details.promo?.shopId === vendorId
        ? calculatePromoDiscount(lines, details.promo)
        : 0;

    const ref = doc(collection(db, "orders"));
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: lines[0].item.vendorName,
      vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
      items: lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: effectivePrice(item),
        qty,
      })),
      promoCode: promoDiscount > 0 ? details.promo.code : null,
      discount: promoDiscount,
      total: Math.max(0, subtotal - promoDiscount),
      status: "Received",
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, "orders"), where("studentUid", "==", uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      // newest first; sorted here because where() + orderBy() on another field needs an index
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );
      onData(orders);
    },
    onError,
  );
}

// Orders for the signed-in vendor's stall.
export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(
    collection(db, "orders"),
    where("vendorOwnerUid", "==", ownerUid),
  );
  return onSnapshot(
    q,
    (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

// Vendor: change only the status (matches TODO 5 in firestore.rules).
export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, "orders", orderId), { status });

// Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, "orders", orderId), { pickupTime });
}

// Delete: remove the whole document.
export function cancelOrder(orderId) {
  return deleteDoc(doc(db, "orders", orderId));
}
