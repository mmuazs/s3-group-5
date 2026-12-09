// Feature: Favourites · Owner: 2410813
// Screen: /favourites. Every saved dish, grouped by shop, with one-tap reorder.
import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { useVendors } from '../../hooks/useVendors.js'
import MenuItemCard from '../../components/MenuItemCard.jsx'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import { useFavourites } from './useFavourites.js'
import { useMenus } from './useMenus.js'
import './favourites.css'

function FavouritesPage() {
  const { favourites, loading: favLoading, error: favError, removeFavourite } = useFavourites()
  const { vendors, loading: vendorsLoading, error: vendorsError, reload } = useVendors()
  const { menus, loading: menusLoading, error: menusError } = useMenus(
    favourites.map((f) => f.vendorId),
  )
  const { addToCart } = useCart()
  const [message, setMessage] = useState('')

  if (favLoading || vendorsLoading || menusLoading) return <Loading />
  const error = favError || vendorsError || menusError
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  // Join each saved dish with its live menu item and its shop.
  const groups = [] // [{ vendor, items }], one entry per shop
  const gone = [] // saved dishes the shop has removed (or the shop is gone)
  for (const fav of favourites) {
    const vendor = vendors.find((v) => v.id === fav.vendorId)
    const live = menus[fav.vendorId]?.find((i) => i.id === fav.itemId)
    if (!vendor || !live) {
      gone.push(fav)
      continue
    }
    // Same extra fields as VendorPage adds, so checkout can split orders per shop.
    const item = { ...live, vendorName: vendor.name, vendorOwnerUid: vendor.ownerUid ?? null }
    let group = groups.find((g) => g.vendor.id === vendor.id)
    if (!group) {
      group = { vendor, items: [] }
      groups.push(group)
    }
    group.items.push(item)
  }

  const available = groups.flatMap((g) => g.items).filter((item) => item.available)

  // Fast reorder: every available favourite goes into the cart in one tap.
  function handleAddAll() {
    available.forEach((item) => addToCart(item))
    setMessage(`Added ${available.length} ${available.length === 1 ? 'dish' : 'dishes'} to your cart.`)
  }

  if (favourites.length === 0) {
    return (
      <section>
        <h2 className="section-title">My favourites</h2>
        <p className="muted">No favourites yet. Tap ♡ on any dish to save it here.</p>
        <p><Link to="/">Browse the shops</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My favourites</h2>

      <div className="fav-toolbar">
        <button
          type="button"
          className="btn btn-small"
          onClick={handleAddAll}
          disabled={available.length === 0}
        >
          Add all available to cart ({available.length})
        </button>
        {message && (
          <p className="muted" role="status">
            {message} <Link to="/cart">Go to cart</Link>
          </p>
        )}
      </div>

      {groups.map(({ vendor, items }) => (
        <div key={vendor.id}>
          <h3 className="fav-shop">
            <Link to={`/vendor/${vendor.id}`}>{vendor.name}</Link>
          </h3>
          <div className="grid">
            {items.map((item) => (
              <MenuItemCard key={item.id} item={item} onAdd={() => addToCart(item)} />
            ))}
          </div>
        </div>
      ))}

      {gone.length > 0 && (
        <div className="card fav-gone">
          <h3>No longer on the menu</h3>
          <ul>
            {gone.map((fav) => (
              <li key={fav.id}>
                {fav.name}{' '}
                <button type="button" className="link danger" onClick={() => removeFavourite(fav.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default FavouritesPage
