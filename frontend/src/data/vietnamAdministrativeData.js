let cachedProvincesPromise = null

const LEGACY_PROVINCE_TO_MERGED = {
  'kiên giang': 'Tỉnh An Giang',
  'bắc giang': 'Tỉnh Bắc Ninh',
  'bạc liêu': 'Tỉnh Cà Mau',
  'phú yên': 'Tỉnh Đắk Lắk',
  'bình phước': 'Tỉnh Đồng Nai',
  'tiền giang': 'Tỉnh Đồng Tháp',
  'bình định': 'Tỉnh Gia Lai',
  'thái bình': 'Tỉnh Hưng Yên',
  'ninh thuận': 'Tỉnh Khánh Hòa',
  'đắk nông': 'Tỉnh Lâm Đồng',
  'bình thuận': 'Tỉnh Lâm Đồng',
  'yên bái': 'Tỉnh Lào Cai',
  'hà nam': 'Tỉnh Ninh Bình',
  'nam định': 'Tỉnh Ninh Bình',
  'vĩnh phúc': 'Tỉnh Phú Thọ',
  'hòa bình': 'Tỉnh Phú Thọ',
  'hoà bình': 'Tỉnh Phú Thọ',
  'kon tum': 'Tỉnh Quảng Ngãi',
  'quảng bình': 'Tỉnh Quảng Trị',
  'long an': 'Tỉnh Tây Ninh',
  'bắc kạn': 'Tỉnh Thái Nguyên',
  'sóc trăng': 'Thành phố Cần Thơ',
  'hậu giang': 'Thành phố Cần Thơ',
  'quảng nam': 'Thành phố Đà Nẵng',
  'hải dương': 'Thành phố Hải Phòng',
  'thừa thiên huế': 'Thành phố Huế',
  'bình dương': 'Thành phố Hồ Chí Minh',
  'bà rịa - vũng tàu': 'Thành phố Hồ Chí Minh',
  'hà giang': 'Tỉnh Tuyên Quang',
  'bến tre': 'Tỉnh Vĩnh Long',
  'trà vinh': 'Tỉnh Vĩnh Long'
}

export const loadVietnamProvinces = () => {
  if (!cachedProvincesPromise) {
    cachedProvincesPromise = import('./vietnamAdministrativeData.json').then(
      (module) => module.default || module
    )
  }
  return cachedProvincesPromise
}

export const resolveMergedProvinceAlias = (cleanProvinceName) => {
  if (!cleanProvinceName) return null
  return LEGACY_PROVINCE_TO_MERGED[cleanProvinceName.toLowerCase().trim()] || null
}
