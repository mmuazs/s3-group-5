// Feature: Ratings and reviews · owner 2414517
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function subscribeToVendorReviews(vendorId, onData, onError) {
  if (!vendorId) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, "reviews"), where("vendorId", "==", vendorId));
  return onSnapshot(
    q,
    (snapshot) => {
      const reviews = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      reviews.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );
      onData(reviews);
    },
    onError,
  );
}

export function subscribeToStudentReviews(studentUid, onData, onError) {
  if (!studentUid) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, "reviews"),
    where("studentUid", "==", studentUid),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError,
  );
}

export function submitOrderReview({
  orderId,
  vendorId,
  studentUid,
  studentName,
  rating,
  comment,
}) {
  return setDoc(doc(db, "reviews", orderId), {
    orderId,
    vendorId,
    studentUid,
    studentName: studentName || "Student",
    rating: Number(rating),
    comment: comment.trim(),
    createdAt: serverTimestamp(),
  });
}
