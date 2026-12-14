import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import AllergenFilter from '../features/allergens/AllergenFilter.jsx'          // allergens
import { useAllergenFilter } from '../features/allergens/useAllergenFilter.js' // allergens
import QueueBadge from '../features/queue-estimator/QueueBadge.jsx' // queue estimator
import VendorReviews from '../features/ratings/VendorReviews.jsx' // ratings

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error } = useVendor(id)

  // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor?.name,
    vendorOwnerUid: vendor?.ownerUid ?? null,
  }))
  const filter = useAllergenFilter(items) // allergens

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <AllergenFilter {...filter} shown={filter.filtered.length} total={items.length} /> {/* allergens */}
      <QueueBadge shopId={id} /> {/* queue estimator */}
      <MenuList items={filter.filtered} />
      <VendorReviews vendorId={id} /> {/* ratings and reviews */}
    </section>
  )
}

export default VendorPage