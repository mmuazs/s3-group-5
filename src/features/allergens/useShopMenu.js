// Feature: Allergen & halal info
// Owner: 2415349
// File: useShopMenu.js: custom hook, listens live to one shop's menu with onSnapshot
// Used in: AllergenEditor.jsx (vendor dashboard)

import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase.js'

export function useShopMenu(shopId) {
  // Remember WHICH shop the data belongs to, so loading is worked out, not set inside the effect.
  const [state, setState] = useState({ shopId: null, menu: [], error: null })

  useEffect(() => {
    if (!shopId) return
    const unsubscribe = onSnapshot(
      collection(db, 'vendors', shopId, 'menu'),
      (snap) => {
        const menu = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        menu.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
        setState({ shopId, menu, error: null })
      },
      (err) => setState({ shopId, menu: [], error: err.message }),
    )
    return unsubscribe // stop listening when the page closes or shopId changes
  }, [shopId])

  const current = state.shopId === shopId
  return { menu: current ? state.menu : [], loading: !current, error: current ? state.error : null }
}