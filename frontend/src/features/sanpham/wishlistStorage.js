function getWishlistKey(user) {
  const accountId = user?.maTaiKhoan || user?.id || user?.email || 'guest'
  return `torano-wishlist:${accountId}`
}

export function getWishlist(user) {
  try {
    const value = JSON.parse(localStorage.getItem(getWishlistKey(user)) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function setWishlist(user, products) {
  const wishlist = Array.isArray(products) ? products : []
  localStorage.setItem(getWishlistKey(user), JSON.stringify(wishlist))
  window.dispatchEvent(new CustomEvent('torano:wishlist-updated', { detail: wishlist }))
  return wishlist
}

export function toggleWishlistProduct(user, product) {
  const current = getWishlist(user)
  const productId = product?.maSanPham ?? product?.id
  const exists = current.some((item) => String(item.maSanPham ?? item.id) === String(productId))
  const updated = exists
    ? current.filter((item) => String(item.maSanPham ?? item.id) !== String(productId))
    : [...current, product]

  return { wishlist: setWishlist(user, updated), added: !exists }
}
