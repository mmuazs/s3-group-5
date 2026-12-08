// Feature: Allergen & halal info
// Owner: 2415349
// File: allergens.js: the fixed lists and the one Firestore write for this feature
// Data: allergens (array) and halal (string) on vendors/{shopId}/menu/{itemId}
// Rule: firestore.rules, block "Feature: Allergen & halal info · owner 2415349"

import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

export const ALLERGENS = [
  { key: 'peanut', label: 'Peanut' },
  { key: 'treenut', label: 'Tree nut' },
  { key: 'dairy', label: 'Dairy' },
  { key: 'egg', label: 'Egg' },
  { key: 'gluten', label: 'Gluten' },
  { key: 'seafood', label: 'Seafood' },
  { key: 'soy', label: 'Soy' },
  { key: 'sesame', label: 'Sesame' },
]

export const HALAL = {
  certified: 'Halal certified',
  'muslim-owned': 'Muslim-owned',
  'not-halal': 'Not halal',
  unknown: 'Halal status unknown',
}

export function updateAllergens(shopId, itemId, { allergens, halal }) {
  return updateDoc(doc(db, 'vendors', shopId, 'menu', itemId), { allergens, halal })
}


export const halalOf = (item) => item.halal ?? 'unknown'
export const allergensOf = (item) => item.allergens ?? []