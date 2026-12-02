const SYMBOLS = [
  ['search', <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>],
  ['calendar', <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>],
  ['sort', <><path d="M8 5v14M4 15l4 4 4-4M16 19V5M12 9l4-4 4 4" /></>],
  ['sort-asc', <><path d="M8 5v14M4 9l4-4 4 4M16 19V5" /></>],
  ['sort-desc', <><path d="M8 5v14M4 15l4 4 4-4M16 19V5" /></>],
  ['filter', <path d="M3 5h18l-7 8v6l-4-2v-4L3 5z" />],
  ['back', <><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></>],
  ['order', <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" /><path d="M9 8h6M9 12h6" /></>],
  ['shirt', <path d="M8 3L3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c0 2-1.5 3-4 3S8 5 8 3z" />],
  ['check', <path d="M5 12.5l4.5 4.5L19 7.5" />],
  ['trash', <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></>],
  ['user', <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>],
  ['pin', <><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>],
  ['card', <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>],
  ['truck', <><path d="M2 6h12v10H2z" /><path d="M14 9h4.5l3 3.5V16H14z" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></>],
  ['note', <><path d="M5 4h14v16H5z" /><path d="M9 9h6M9 13h4" /></>],
  ['clock', <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>],
  ['box', <><path d="M3 7l9-4 9 4v10l-9 4-9-4V7z" /><path d="M3 7l9 4 9-4M12 11v10" /></>],
  ['logout', <><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" /></>],
]

function IconSprite() {
  return (
    <svg className="admin-orders-icon-sprite" aria-hidden="true" focusable="false">
      {SYMBOLS.map(([id, shape]) => (
        <symbol key={id} id={`admin-order-${id}`} viewBox="0 0 24 24">
          {shape}
        </symbol>
      ))}
    </svg>
  )
}

export function OrderIcon({ name, ...props }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <use href={`#admin-order-${name}`} />
    </svg>
  )
}

export default IconSprite
