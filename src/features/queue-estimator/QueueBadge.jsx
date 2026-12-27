// Feature: Queue estimator · owner 2410463
// Shows "About N minutes" on a shop page. Works for any shop, online or offline.

import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { useSubscription } from '../../hooks/useSubscription.js'
import { subscribeToQueue } from './queueService.js'
import { estimateMinutes } from './estimate.js'
import { useQueueConfig } from './useQueueConfig.js'

function QueueBadge({ shopId }) {
  const online = useOnlineStatus()
  const config = useQueueConfig()
  const { data, loading, error } = useSubscription(subscribeToQueue, [shopId])

  if (error || loading || !data) return null

  // Nothing saved on this phone for this shop: do not invent a time.
  if (!data.exists && data.fromCache) {
    return online ? null : (
      <p className="muted">Queue time needs a connection (not saved on this phone yet).</p>
    )
  }

  const minutes = estimateMinutes(data.prepMinutes, data.openOrders, config)
  return (
    <>
      <p className="muted">⏱ Queue: about {minutes} minutes</p>
      {data.fromCache && !online && (
        <p className="cache-note">Saved copy from your last visit.</p>
      )}
    </>
  )
}

export default QueueBadge