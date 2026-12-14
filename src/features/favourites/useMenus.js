// Feature: Favourites · Owner: 2410813
// Live menus for a list of shops, so /favourites shows today's price and "Sold out".
import { useEffect, useState } from 'react'
import { subscribeToMenu } from '../../services/vendors.js'

export function useMenus(vendorIds) {
  const [menus, setMenus] = useState({}) // { vendorId: [items] }
  const [error, setError] = useState(null)

  // A string key: the effect re-runs only when the set of shops really changes.
  const key = [...new Set(vendorIds)].sort().join(',')

  useEffect(() => {
    if (!key) return
    const stops = key.split(',').map((vendorId) =>
      subscribeToMenu(
        vendorId,
        (items) => setMenus((prev) => ({ ...prev, [vendorId]: items })),
        (err) => setError(err.message),
      ),
    )
    return () => stops.forEach((stop) => stop()) // one listener per shop, one cleanup each
  }, [key])

  const loading = key !== '' && key.split(',').some((id) => !(id in menus))
  return { menus, loading, error }
}
