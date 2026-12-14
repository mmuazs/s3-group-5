import FavouriteButton from "../features/favourites/FavouriteButton.jsx"; // Favourites · 2410813
import AllergenBadges from "../features/allergens/AllergenBadges.jsx";
import {
  effectivePrice,
  hasPromoPrice,
} from "../features/promotions/promotions.js";

function MenuItemCard({ item, onAdd }) {
  const onSale = hasPromoPrice(item);
  const finalPrice = effectivePrice(item);

  return (
    <article className="card menu-card">
      <FavouriteButton item={item} />
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>
      <p className="tag">{item.category}</p>
      {onSale && <span className="promo-badge">PROMO</span>}
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <AllergenBadges item={item} />
      {onSale ? (
        <div className="price-wrap">
          <span className="price-old">RM {item.price.toFixed(2)}</span>
          <span className="price-promo">RM {finalPrice.toFixed(2)}</span>
        </div>
      ) : (
        <p className="price">RM {item.price.toFixed(2)}</p>
      )}
      <button className="btn" disabled={!item.available} onClick={onAdd}>
        {item.available ? "Add to cart" : "Sold out"}
      </button>
    </article>
  );
}

export default MenuItemCard;
