// Feature: Allergen & halal info
// Owner: 2415349
// File: useShopMenu.js: custom hook, listens live to one shop's menu with onSnapshot
// Used in: AllergenEditor.jsx (vendor dashboard)

import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase.js'

const EMPTY = { shopId: null, menu: [], fromCache: false, error: null }

export function useShopMenu(shopId) {
  // Remember WHICH shop the data belongs to, so loading is worked out, not set inside the effect.
  const [state, setState] = useState(EMPTY)

  useEffect(() => {
    if (!shopId) return
    const unsubscribe = onSnapshot(
      collection(db, 'vendors', shopId, 'menu'),
      // Run again when a queued write reaches the server, so "waiting to sync" disappears by itself.
      { includeMetadataChanges: true },
      (snap) => {
        const menu = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          pending: d.metadata.hasPendingWrites, // still queued on this device?
        }))
        menu.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
        setState({ shopId, menu, fromCache: snap.metadata.fromCache, error: null })
      },
      (err) => setState({ ...EMPTY, shopId, error: err.message }),
    )
    return unsubscribe // stop listening when the page closes or shopId changes
  }, [shopId])

  const current = state.shopId === shopId ? state : EMPTY
  return {
    menu: current.menu,
    fromCache: current.fromCache,
    error: current.error,
    loading: state.shopId !== shopId,
  }
}