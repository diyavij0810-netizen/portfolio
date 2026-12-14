const corners = [
  'top-3 left-3 border-t border-l',
  'top-3 right-3 border-t border-r',
  'bottom-3 left-3 border-b border-l',
  'bottom-3 right-3 border-b border-r',
]

export default function HUDFrame() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      {corners.map((pos) => (
        <div key={pos} className={`absolute h-5 w-5 border-accent/40 ${pos}`} />
      ))}
    </div>
  )
}
