// Feature: Favourites · Owner: 2410813
// The one way any component reads the favourites context.
import { useContext } from 'react'
import { FavouritesContext } from './favourites-context.js'

export function useFavourites() {
  const context = useContext(FavouritesContext)
  if (!context) throw new Error('useFavourites must be used inside <FavouritesProvider>')
  return context
}
