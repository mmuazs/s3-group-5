// Feature: Allergen & halal info
// Owner: 2415349
// File: useAllergenFilter.js: the student's filter choices (local state) and the filtered menu
// Used in: src/pages/VendorPage.jsx

import { useState } from 'react'
import { halalOf, allergensOf } from './allergens.js'

export function useAllergenFilter(items) {
  const [avoid, setAvoid] = useState([])          // allergen keys the student wants to avoid
  const [halalOnly, setHalalOnly] = useState(false)

  function toggleAvoid(key) {
    setAvoid((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  function clear() {
    setAvoid([])
    setHalalOnly(false)
  }

  const filtered = items.filter((item) => {
    if (halalOnly && halalOf(item) !== 'certified') return false
    return !allergensOf(item).some((a) => avoid.includes(a))
  })

  return { avoid, toggleAvoid, halalOnly, setHalalOnly, clear, filtered }
}