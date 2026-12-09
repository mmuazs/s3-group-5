// Feature: Allergen & halal info
// Owner: 2415349
// File: AllergenFilter.jsx: collapsible chip filter for allergens and halal
// Used in: src/pages/VendorPage.jsx

import { useState } from 'react'
import { ALLERGENS } from './allergens.js'

function AllergenFilter({ avoid, toggleAvoid, halalOnly, setHalalOnly, clear, shown, total }) {
  const [open, setOpen] = useState(false) // collapsed by default: cleaner page
  const active = avoid.length > 0 || halalOnly

  // Short summary for the closed bar, e.g. "Halal · no Dairy, Gluten"
  const summary = [
    halalOnly && 'Halal only',
    avoid.length > 0 && `no ${ALLERGENS.filter((a) => avoid.includes(a.key)).map((a) => a.label).join(', ')}`,
  ].filter(Boolean).join(' · ')

  return (
    <section className={`card allergen-filter ${open ? 'is-open' : ''}`} aria-label="Dietary filter">
      <button type="button" className="af-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="af-title">🥗 Dietary filter</span>
        {active && !open && <span className="af-summary">{summary}</span>}
        <span className={`af-count ${active ? 'on' : ''}`}>{shown} of {total}</span>
        <span className="af-arrow" aria-hidden="true">▾</span>
      </button>

      {open && (
        <div className="af-body">
          <label className={`chip chip-halal ${halalOnly ? 'on' : ''}`}>
            <input type="checkbox" checked={halalOnly} onChange={(e) => setHalalOnly(e.target.checked)} />
            {halalOnly ? '✓ ' : ''}Halal certified only
          </label>

          <p className="af-label">Hide items that contain</p>
          <div className="af-chips">
            {ALLERGENS.map((a) => {
              const on = avoid.includes(a.key)
              return (
                <label key={a.key} className={`chip chip-allergen ${on ? 'on' : ''}`}>
                  <input type="checkbox" checked={on} onChange={() => toggleAvoid(a.key)} />
                  {on ? '✕ ' : ''}{a.label}
                </label>
              )
            })}
          </div>

          {active && <button type="button" className="af-clear" onClick={clear}>Clear filter</button>}
        </div>
      )}

           {shown === 0 && total > 0 && <p className="af-empty">No items match your filter. Try removing one.</p>}
    </section>
  )
}

export default AllergenFilter