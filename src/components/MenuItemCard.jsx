import FavouriteButton from '../features/favourites/FavouriteButton.jsx' // Favourites · 2410813
import AllergenBadges from '../features/allergens/AllergenBadges.jsx'

function MenuItemCard({ item, onAdd }) {
  return (
    <article className="card menu-card">
      <FavouriteButton item={item} />
      <div className="thumb" aria-hidden="true">{item.name.charAt(0)}</div>
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
            <AllergenBadges item={item} />
      <p className="price">RM {item.price.toFixed(2)}</p>
      <button className="btn" disabled={!item.available} onClick={onAdd}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default MenuItemCard
