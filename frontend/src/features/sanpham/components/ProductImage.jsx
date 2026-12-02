import { useState } from 'react'

export default function ProductImage({ src, name, ...props }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <div {...props} className={`store-image-empty ${props.className || ''}`} role="img" aria-label={`${name}: chưa có ảnh`}>Chưa có ảnh sản phẩm</div>
  return <img {...props} src={src} alt={name} onError={() => setFailed(true)} />
}

