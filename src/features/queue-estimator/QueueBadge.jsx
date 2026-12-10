// Feature: Queue estimator · owner 2410463
// Shows "About N minutes" on a shop page. Works for any shop.

import { useSubscription } from '../../hooks/useSubscription.js'
import { subscribeToQueue } from './queueService.js'
import { estimateMinutes } from './estimate.js'

function QueueBadge({ shopId }) {
  const { data, error } = useSubscription(subscribeToQueue, [shopId])

  if (error) return null
  const minutes = estimateMinutes(data?.prepMinutes, data?.openOrders)

  return (
    <p className="muted">
      ⏱ Queue: about {minutes} minutes
    </p>
  )
}

export default QueueBadge