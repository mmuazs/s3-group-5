import { useMyOrders } from "../hooks/useMyOrders.js";
import OrderStatus from "../components/OrderStatus.jsx";
import OrderActions from "../components/OrderActions.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import { useAuth } from "../hooks/useAuth.js";
import ReviewForm from "../features/ratings/ReviewForm.jsx";
import { useStudentReviewedOrderIds } from "../features/ratings/useRatings.js";

function OrdersPage() {
  const { orders, loading, error } = useMyOrders();
  const { user } = useAuth();
  const reviewedIds = useStudentReviewedOrderIds(user?.uid);

  if (loading) return <Loading />;
  if (error)
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">You haven't placed any orders yet.</p>
      </section>
    );
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              {order.vendorName} · pickup {order.pickupTime}
            </p>
            <p className="muted">
              {order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
            </p>
            <p className="muted">
              Placed{" "}
              {order.createdAt
                ? order.createdAt.toDate().toLocaleString("en-MY")
                : "just now"}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <OrderStatus status={order.status} />
            {order.status === "Received" && <OrderActions order={order} />}
            // Show review form if order is collected and not yet reviewed
            {order.status === "Collected" && !reviewedIds.has(order.id) && (
              <ReviewForm order={order} user={user} />
            )}
            {reviewedIds.has(order.id) && (
              <span
                style={{
                  fontSize: "0.8rem",
                  color: "#0f766e",
                  fontWeight: 600,
                }}
              >
                ✓ Reviewed
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default OrdersPage;
