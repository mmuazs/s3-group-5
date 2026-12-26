// Feature: Queue estimator · owner 2410463
// Vendor sets prepMinutes; this also keeps the open-order count up to date.
// Offline: saving never waits for the network.

import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { useSubscription } from '../../hooks/useSubscription.js'
import { subscribeToVendorOrders } from '../../services/orders.js'
import { subscribeToQueue, savePrepMinutes, saveOpenOrders } from './queueService.js'

const OPEN = ['Received', 'Preparing']

function VendorQueueSettings({ shopId }) {
  const { user } = useAuth()
  const online = useOnlineStatus()
  const queue = useSubscription(subscribeToQueue, [shopId])
  const orders = useSubscription(subscribeToVendorOrders, [user?.uid], [])
  const [minutes, setMinutes] = useState('')
  const [message, setMessage] = useState('')

  const openCount = (orders.data ?? []).filter(
    (o) => o.vendorId === shopId && OPEN.includes(o.status),
  ).length

  // Keep the stored open-order count in step with the real orders (online only).
  useEffect(() => {
    if (!online || queue.loading || orders.loading) return
    if (queue.data?.fromCache) return // wait for the server's value
    if (queue.data?.openOrders !== openCount) {
      saveOpenOrders(shopId, openCount).catch((err) =>
        console.error('openOrders write:', err),
      )
    }
  }, [online, openCount, queue.loading, orders.loading, queue.data, shopId])

  useEffect(() => {
    if (queue.data?.prepMinutes != null) setMinutes(String(queue.data.prepMinutes))
  }, [queue.data?.prepMinutes])

  function handleSave(e) {
    e.preventDefault()
    const n = Number(minutes)
    if (!(n >= 1 && n <= 120)) {
      setMessage('Enter 1 to 120 minutes')
      return
    }
    setMessage(online ? 'Saving…' : 'Saved on this phone. Waiting to send.')
    // Do not await: offline, this only finishes after you reconnect.
    savePrepMinutes(shopId, n)
      .then(() => setMessage('Saved'))
      .catch((err) => {
        console.error('prepMinutes write:', err)
        setMessage('Could not save')
      })
  }

  return (
    <section>
      <h3>Queue estimator</h3>
      <p className="muted">Open orders now: {openCount}</p>
      <form onSubmit={handleSave}>
        <label>
          Prep time (minutes){' '}
          <input
            type="number" min="1" max="120"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </label>{' '}
        <button type="submit">Save</button> {message}
      </form>
    </section>
  )
}

export default VendorQueueSettings