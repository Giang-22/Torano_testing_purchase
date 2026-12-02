function QuickMasterSection({
  danhMucs,
  maus,
  kichThuocs,
  newDanhMuc,
  setNewDanhMuc,
  newMau,
  setNewMau,
  newKichThuoc,
  setNewKichThuoc,
  onCreateDanhMuc,
  onCreateMau,
  onCreateKichThuoc,
}) {
  return (
    <section className="quick-master-grid" aria-label="Khởi tạo nhanh dữ liệu gốc">
      <form className="quick-card" onSubmit={onCreateDanhMuc}>
        <div className="quick-card-head">
          <h3>DANH MỤC SẢN PHẨM</h3>
          <span className="quick-count">{danhMucs.length}</span>
        </div>
        <div className="quick-input-row">
          <input
            type="text"
            placeholder="VD: Áo Sơ Mi, Áo Polo..."
            value={newDanhMuc}
            onChange={(e) => setNewDanhMuc(e.target.value)}
          />
          <button type="submit">+ THÊM</button>
        </div>
        <div className="chip-list">
          {danhMucs.map((dm) => (
            <span key={dm.maDanhMuc} className="chip">
              #{dm.maDanhMuc} {dm.tenDanhMuc}
            </span>
          ))}
        </div>
      </form>

      <form className="quick-card" onSubmit={onCreateMau}>
        <div className="quick-card-head">
          <h3>KHO MÀU SẮC</h3>
          <span className="quick-count">{maus.length}</span>
        </div>
        <div className="quick-input-row">
          <input
            type="text"
            placeholder="VD: Đen, Trắng, Xanh Navy..."
            value={newMau}
            onChange={(e) => setNewMau(e.target.value)}
          />
          <button type="submit">+ THÊM</button>
        </div>
        <div className="chip-list">
          {maus.map((m) => (
            <span key={m.maMau} className="chip">
              #{m.maMau} {m.tenMau}
            </span>
          ))}
        </div>
      </form>

      <form className="quick-card" onSubmit={onCreateKichThuoc}>
        <div className="quick-card-head">
          <h3>KHO KÍCH THƯỚC</h3>
          <span className="quick-count">{kichThuocs.length}</span>
        </div>
        <div className="quick-input-row">
          <input
            type="text"
            placeholder="VD: S, M, L, XL, 38, 39..."
            value={newKichThuoc}
            onChange={(e) => setNewKichThuoc(e.target.value)}
          />
          <button type="submit">+ THÊM</button>
        </div>
        <div className="chip-list">
          {kichThuocs.map((kt) => (
            <span key={kt.maKichThuoc} className="chip">
              #{kt.maKichThuoc} {kt.tenKichThuoc}
            </span>
          ))}
        </div>
      </form>
    </section>
  )
}

export default QuickMasterSection
