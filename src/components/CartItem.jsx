import {
  effectivePrice,
  hasPromoPrice,
} from "../features/promotions/promotions.js";

function CartItem({ line, onChangeQty, onRemove }) {
  const { item, qty } = line;
  const unitPrice = effectivePrice(item);

  return (
    <li className="cart-line">
      <div>
        <p className="cart-name">{item.name}</p>
        <p className="muted">
          RM {unitPrice.toFixed(2)} each
          {hasPromoPrice(item) && (
            <span className="price-old"> (was RM {item.price.toFixed(2)})</span>
          )}
        </p>
      </div>
      <div className="qty">
        <button type="button" onClick={() => onChangeQty(item.id, -1)}>
          −
        </button>
        <span>{qty}</span>
        <button type="button" onClick={() => onChangeQty(item.id, 1)}>
          +
        </button>
      </div>
      <p className="line-total">RM {(unitPrice * qty).toFixed(2)}</p>
      <button
        type="button"
        className="link danger"
        onClick={() => onRemove(item.id)}
      >
        Remove
      </button>
    </li>
  );
}

export default CartItem;
