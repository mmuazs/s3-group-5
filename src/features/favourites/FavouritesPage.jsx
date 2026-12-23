// Feature: Favourites · Owner: 2410813
// Screen: /favourites. Every saved dish, grouped by shop, with one-tap reorder.
import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { useVendors } from '../../hooks/useVendors.js'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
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
  const online = useOnlineStatus()
  const [message, setMessage] = useState('')

  if (favLoading || vendorsLoading || menusLoading) return <Loading />
  const error = favError || vendorsError || menusError
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  // Join each saved dish with its live menu item and its shop.
  const groups = [] // [{ vendor, items }], one entry per shop
  const missing = [] // saved dishes we have no menu item for
  for (const fav of favourites) {
    const vendor = vendors.find((v) => v.id === fav.vendorId)
    const live = menus[fav.vendorId]?.find((i) => i.id === fav.itemId)
    if (!vendor || !live) {
      missing.push(fav)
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
        <p className="muted">
          {online
            ? 'No favourites yet. Tap ♡ on any dish to save it here.'
            : 'You are offline and no favourites are saved on this device yet.'}
        </p>
        <p><Link to="/">Browse the shops</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My favourites</h2>

      {!online && (
        <p className="fav-offline" role="status">
          You are offline. These are your saved dishes, so prices may have changed.
          Hearts you tap now are kept and sync when you are back online.
        </p>
      )}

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

      {/* Offline, a missing dish may only mean its menu was never saved on this
          device, so show the saved name and price and don't offer Remove. */}
      {missing.length > 0 && (
        <div className="card fav-gone">
          <h3>{online ? 'No longer on the menu' : 'Menu not saved on this device'}</h3>
          <ul>
            {missing.map((fav) => (
              <li key={fav.id}>
                {fav.name}{' '}
                {online ? (
                  <button type="button" className="link danger" onClick={() => removeFavourite(fav.id)}>
                    Remove
                  </button>
                ) : (
                  <span className="muted">RM {Number(fav.price).toFixed(2)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default FavouritesPage
