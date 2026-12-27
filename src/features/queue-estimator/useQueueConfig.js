// Feature: Queue estimator · owner 2410463
// Loads the fixed numbers over HTTP so the service worker can cache them.

import { useEffect, useState } from 'react'
import { DEFAULT_CONFIG } from './estimate.js'

export function useQueueConfig() {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  useEffect(() => {
    fetch('/data/queue-estimator.json')
      .then((res) => res.json())
      .then((data) => setConfig({ ...DEFAULT_CONFIG, ...data }))
      .catch(() => setConfig(DEFAULT_CONFIG)) // offline and never loaded before
  }, [])
  return config
}