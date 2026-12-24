// Feature: Allergen & halal info
// Owner: 2415349
// File: AllergenEditor.jsx: the shop's vendor sets allergens + halal per menu item
// Used in: src/pages/DashboardPage.jsx (vendor only)

import { useState } from 'react'
import { ALLERGENS, HALAL, halalOf, allergensOf, updateAllergens } from './allergens.js'
import { useShopMenu } from './useShopMenu.js'

function ItemRow({ shopId, item }) {

  const [halal, setHalal] = useState(halalOf(item))
  const [allergens, setAllergens] = useState(allergensOf(item))
  const [status, setStatus] = useState('')

  const changed = halal !== halalOf(item)
    || [...allergens].sort().join() !== [...allergensOf(item)].sort().join()

  function toggle(key) {
    setStatus('')
    setAllergens((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  // Don't wait for the save: offline, it only finishes after reconnecting.
  function handleSave() {
    setStatus('')
    updateAllergens(shopId, item.id, { allergens, halal })
      .then(() => setStatus('Saved ✓'))
      .catch((err) => setStatus(`Could not save: ${err.code ?? err.message}`))
  }


  return (
    <li className="ae-row">
      <div className="ae-top">
        <p className="cart-name">{item.name}</p>
        <select value={halal} onChange={(e) => { setStatus(''); setHalal(e.target.value) }} aria-label={`Halal status for ${item.name}`}>
          {Object.entries(HALAL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <div className="af-chips">
        {ALLERGENS.map((a) => {
          const on = allergens.includes(a.key)
          return (
            <label key={a.key} className={`chip chip-allergen ${on ? 'on' : ''}`}>
              <input type="checkbox" checked={on} onChange={() => toggle(a.key)} />
              {on ? '⚠ ' : ''}{a.label}
            </label>
          )
        })}
      </div>
      <div className="ae-actions">
        <button type="button" className="btn btn-small" disabled={!changed} onClick={handleSave}>Save</button>
        {item.pending
          ? <span className="muted">Saved on this device · waiting to sync</span>
          : status && <span className="muted">{status}</span>}      </div>
    </li>
  )
}

function AllergenEditor({ shopId }) {
  const { menu, fromCache, loading, error } = useShopMenu(shopId)
  if (loading) return <p className="muted">Loading menu…</p>
  if (error) return <p className="field-error">{error}</p>

  return (
    <section className="card allergen-editor">
      <h3>🥗 Allergens & halal</h3>
      <p className="muted">Tick what each item contains and set its halal status. Students see this on your menu and can filter by it.</p>
      {menu.length === 0 && (
        <p className="muted">
          {fromCache ? 'Menu not saved on this device yet. Connect once to download it.' : 'No menu items yet.'}
        </p>
      )}
      <ul className="ae-list">
        {menu.map((item) => (
          <ItemRow key={item.id} shopId={shopId} item={item} />
        ))}
      </ul>
    </section>
  )
}

export default AllergenEditor