// Feature: Favourites · Owner: 2410813
// Every Firestore read and write for favourites lives in this file.
// Data: users/{uid}/favourites/{favId}, one document per saved dish.
import { collection, doc, onSnapshot, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../firebase.js'

const favouritesOf = (uid) => collection(db, 'users', uid, 'favourites')

// Shop id + item id, so two shops using the same item id never clash.
export const favouriteId = (vendorId, itemId) => `${vendorId}_${itemId}`

// Live list of one user's favourites, newest first. Returns the unsubscribe function.
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    favouritesOf(uid),
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      // addedAt is null for a moment after our own write, so treat that as "now"
      list.sort(
        (a, b) =>
          (b.addedAt?.toMillis?.() ?? Date.now()) - (a.addedAt?.toMillis?.() ?? Date.now()),
      )
      onData(list)
    },
    onError,
  )
}

// Save a dish. Name and price are kept so the page can still show it if the shop removes it.
export function addFavourite(uid, item) {
  return setDoc(doc(favouritesOf(uid), favouriteId(item.vendorId, item.id)), {
    itemId: item.id,
    vendorId: item.vendorId,
    name: item.name,
    price: item.price,
    addedAt: serverTimestamp(),
  })
}

export function removeFavourite(uid, favId) {
  return deleteDoc(doc(favouritesOf(uid), favId))
}
