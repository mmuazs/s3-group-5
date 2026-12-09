// Feature: Allergen & halal info
// Owner: 2415349
// File: AllergenBadges.jsx: shows the halal badge and allergen tags on one menu item
// Used in: src/components/MenuItemCard.jsx (everyone sees it)

import { ALLERGENS, HALAL, halalOf, allergensOf } from './allergens.js'
import './allergens.css'

function AllergenBadges({ item }) {
  const halal = halalOf(item)
  const list = allergensOf(item)

  return (
    <div className="allergen-badges">
      <span className={`halal-badge halal-${halal}`}>{HALAL[halal]}</span>
      {list.length === 0
        ? <span className="allergen-tag none">No listed allergens</span>
        : ALLERGENS.filter((a) => list.includes(a.key)).map((a) => (
            <span key={a.key} className="allergen-tag">⚠ {a.label}</span>
          ))}
    </div>
  )
}

export default AllergenBadges