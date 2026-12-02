export default function ProductRequestState({ loading, error, retry }) {
  if (loading) return <div className="store-state" role="status">Đang tải sản phẩm…</div>
  if (error) return <div className="store-state" role="alert"><h2>Không thể tải sản phẩm</h2><p>{error}</p><button className="store-button" onClick={retry}>Thử lại</button></div>
  return null
}

