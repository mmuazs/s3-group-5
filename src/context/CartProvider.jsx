import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { CartContext } from "./cart-context.js";
import { effectivePrice } from "../features/promotions/promotions.js";

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage("campuseats-cart", []);

  const count = cart.reduce((sum, line) => sum + (line?.qty || 0), 0);
  const total = cart.reduce(
    (sum, line) => sum + effectivePrice(line?.item) * (line?.qty || 0),
    0,
  );

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line?.item?.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line?.item?.id === item.id ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const changeQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line?.item?.id === itemId ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    );
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((line) => line?.item?.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        clearCart,
        count,
        total,
        addToCart,
        changeQty,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
