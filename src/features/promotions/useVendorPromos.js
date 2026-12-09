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

export function useVendorPromos(shopId) {
  const [state, setState] = useState({ shopId: null, promos: [], error: null });

  useEffect(() => {
    if (!shopId) return;
    const q = query(collection(db, "promos"), where("shopId", "==", shopId));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const promos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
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
  if (!normalized) return null;
  const q = query(
    collection(db, "promos"),
    where("code", "==", normalized),
    where("active", "==", true),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { id: docSnap.id, ...docSnap.data() };
}
