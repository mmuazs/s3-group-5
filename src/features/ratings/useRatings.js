// Feature: Ratings and reviews · owner 2414517
import { useMemo } from "react";
import { useSubscription } from "../../hooks/useSubscription";
import {
  subscribeToStudentReviews,
  subscribeToVendorReviews,
} from "./ratingsService";

export function useVendorReviews(vendorId) {
  const { data, loading, error } = useSubscription(
    (onData, onError) => subscribeToVendorReviews(vendorId, onData, onError),
    [vendorId],
  );

  const reviews = data ?? [];

  const { average, count } = useMemo(() => {
    if (reviews.length === 0) return { average: 0, count: 0 };
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return {
      average: Number((sum / reviews.length).toFixed(1)),
      count: reviews.length,
    };
  }, [reviews]);

  return { reviews, average, count, loading, error };
}

export function useStudentReviewedOrderIds(studentUid) {
  const { data } = useSubscription(
    (onData, onError) => subscribeToStudentReviews(studentUid, onData, onError),
    [studentUid],
  );

  return useMemo(() => {
    const ids = new Set();
    for (const r of data ?? []) {
      ids.add(r.orderId || r.id);
    }
    return ids;
  }, [data]);
}
