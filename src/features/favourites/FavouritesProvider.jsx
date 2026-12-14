// Feature: Favourites · Owner: 2410813
// Shares the signed-in user's favourites with every screen:
// the heart on each menu card and the /favourites page.
import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { FavouritesContext } from './favourites-context.js'
import {
  subscribeToFavourites, addFavourite, removeFavourite, favouriteId,
} from './favouritesService.js'

export function FavouritesProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  // The data remembers whose list it is, so after a log out / log in
  // we never show the previous user's hearts.
  const [data, setData] = useState({ uid: null, list: [], error: null })

  useEffect(() => {
    if (!uid) return // guests have no favourites
    const unsubscribe = subscribeToFavourites(
      uid,
      (list) => setData({ uid, list, error: null }),
      (err) => setData({ uid, list: [], error: err.message }),
    )
    return unsubscribe // stop listening on log out or unmount
  }, [uid])

  const mine = uid !== null && data.uid === uid
  const favourites = mine ? data.list : []
  const loading = uid !== null && !mine
  const error = mine ? data.error : null

  function isFavourite(item) {
    return favourites.some((f) => f.id === favouriteId(item.vendorId, item.id))
  }

  // Firestore puts our own write into onSnapshot straight away,
  // so the heart changes at once, even before the server answers.
  function toggleFavourite(item) {
    if (!uid) return Promise.resolve()
    return isFavourite(item)
      ? removeFavourite(uid, favouriteId(item.vendorId, item.id))
      : addFavourite(uid, item)
  }

  function remove(favId) {
    if (!uid) return Promise.resolve()
    return removeFavourite(uid, favId)
  }

  const value = {
    signedIn: uid !== null, favourites, loading, error,
    isFavourite, toggleFavourite, removeFavourite: remove,
  }
  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>
}
