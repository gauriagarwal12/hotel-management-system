export default function StatusBadge({ status }) {
  if (!status) return null
  const formatted = status.replace('_', ' ').toUpperCase()
  return (
    <span className={`badge badge-${status}`}>
      <span className="badge-dot"></span>
      {formatted}
    </span>
  )
}
