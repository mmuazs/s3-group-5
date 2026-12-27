// Feature: Queue estimator · owner 2410463
// Firestore code for the queue estimator (collection: queueSettings).

import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../firebase.js'

export function subscribeToQueue(shopId, onData, onError) {
  return onSnapshot(
    doc(db, 'queueSettings', shopId),
    { includeMetadataChanges: true },
    (snap) =>
      onData({
        ...(snap.exists() ? snap.data() : {}),
        exists: snap.exists(),
        fromCache: snap.metadata.fromCache,
      }),
    onError,
  )
}

function write(shopId, fields) {
  return setDoc(
    doc(db, 'queueSettings', shopId),
    { shopId, ...fields, updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export const savePrepMinutes = (shopId, prepMinutes) =>
  write(shopId, { prepMinutes: Number(prepMinutes) })

export const saveOpenOrders = (shopId, openOrders) =>
  write(shopId, { openOrders })