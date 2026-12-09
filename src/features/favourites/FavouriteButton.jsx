// Feature: Favourites · Owner: 2410813
// The heart on every menu card. Guests get a log-in link instead.
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useFavourites } from './useFavourites.js'
import './favourites.css'

function FavouriteButton({ item }) {
  const { signedIn, isFavourite, toggleFavourite } = useFavourites()
  const location = useLocation()
  const [error, setError] = useState('')

  if (!signedIn) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className="fav-login">
        Log in to save favourites
      </Link>
    )
  }

  const saved = isFavourite(item)

  async function handleClick() {
    setError('')
    try {
      await toggleFavourite(item)
    } catch (err) {
      console.error(err)
      setError('Could not save your favourite. Try again.')
    }
  }

  return (
    <>
      <button
        type="button"
        className={saved ? 'fav-btn saved' : 'fav-btn'}
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`}
      >
        {saved ? '♥' : '♡'}
      </button>
      {error && <p className="field-error" role="alert">{error}</p>}
    </>
  )
}

export default FavouriteButton
