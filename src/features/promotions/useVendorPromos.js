// Feature: Promotions & vouchers
// Owner: 2418579
// File: useVendorPromos.js: subscribes live to a vendor's promo vouchers

import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function isOfflineError(err) {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  const code = String(err?.code ?? "").toLowerCase();
  const msg = String(err?.message ?? "").toLowerCase();
  return (
    code.includes("unavailable") ||
    code.includes("failed-precondition") ||
    msg.includes("offline") ||
    msg.includes("client is offline") ||
    msg.includes("could not reach cloud firestore")
  );
}

export function useVendorPromos(shopId) {
  const [state, setState] = useState({ shopId: null, promos: [], error: null });

  useEffect(() => {
    if (!shopId) return;
    const q = query(collection(db, "promos"), where("shopId", "==", shopId));
    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const promos = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          _fromCache: snap.metadata.fromCache,
          _hasPendingWrites: d.metadata.hasPendingWrites,
        }));
        promos.sort(
          (a, b) =>
            (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
        );
        setState({ shopId, promos, error: null });
      },
      (err) => setState({ shopId, promos: [], error: err.message }),
    );
    return unsubscribe;
  }, [shopId]);

  const current = state.shopId === shopId;
  return {
    promos: current ? state.promos : [],
    loading: !current,
    error: current ? state.error : null,
  };
}

// Look up an active voucher by code when a student applies it at checkout
export async function findPromoByCode(code) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { status: "empty", promo: null };

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { status: "offline", promo: null };
  }

  try {
    const q = query(
      collection(db, "promos"),
      where("code", "==", normalized),
      where("active", "==", true),
    );
    const snap = await getDocs(q);

    // If offline persistence returned an empty cache snapshot while offline, don't claim invalid
    if (snap.empty) {
      if (
        snap.metadata.fromCache &&
        typeof navigator !== "undefined" &&
        !navigator.onLine
      ) {
        return { status: "offline", promo: null };
      }
      return { status: "not_found", promo: null };
    }

    const docSnap = snap.docs[0];
    return {
      status: "ok",
      promo: {
        id: docSnap.id,
        ...docSnap.data(),
        _fromCache: snap.metadata.fromCache,
      },
    };
  } catch (err) {
    if (isOfflineError(err)) {
      return { status: "offline", promo: null };
    }
    throw err;
  }
}
