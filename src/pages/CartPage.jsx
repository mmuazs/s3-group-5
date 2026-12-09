import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useCart } from "../hooks/useCart.js";
import { placeOrders } from "../services/orders.js";
import { calculatePromoDiscount } from "../features/promotions/promotions.js";
import CartItem from "../components/CartItem.jsx";
import CheckoutForm from "../components/CheckoutForm.jsx";

function CartPage() {
  const { cart, total, changeQty, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);

  const validCart = cart.filter((line) => line && line.item);
  const discount = calculatePromoDiscount(validCart, appliedPromo);
  const finalTotal = Math.max(0, total - discount);

  async function handlePlaceOrder(details) {
    setError("");
    try {
      await placeOrders(user, validCart, details);
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(`Could not place the order: ${err.message}`);
    }
  }

  if (validCart.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your cart</h2>
        <p className="muted">Your cart is empty.</p>
      </section>
    );
  }

  return (
    <section>
      <h2 className="section-title">Your cart</h2>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="cart-layout">
        <div className="cart-items">
          {validCart.map((line) => (
            <CartItem
              key={line.item.id}
              line={line}
              onChangeQty={changeQty}
              onRemove={removeFromCart}
            />
          ))}
          <div className="cart-total">
            {discount > 0 && (
              <>
                <p className="muted">Subtotal: RM {total.toFixed(2)}</p>
                <p className="promo-pill">
                  Voucher ({appliedPromo.code}): −RM {discount.toFixed(2)}
                </p>
              </>
            )}
            <h3>Total: RM {finalTotal.toFixed(2)}</h3>
          </div>
        </div>
        <div className="checkout-sidebar">
          <CheckoutForm
            defaultName={user?.displayName ?? ""}
            cart={validCart}
            appliedPromo={appliedPromo}
            onApplyPromo={setAppliedPromo}
            onPlaceOrder={handlePlaceOrder}
          />
        </div>
      </div>
    </section>
  );
}

export default CartPage;
