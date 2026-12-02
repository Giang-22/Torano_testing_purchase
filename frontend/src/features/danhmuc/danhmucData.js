export const DANH_MUC_GROUPS = {
  'ao-nam': {
    key: 'ao-nam',
    name: 'Áo Nam',
    title: 'BỘ SƯU TẬP ÁO NAM',
    description: 'Khám phá những thiết kế áo thời thượng, trẻ trung và thanh lịch nhất của Torano.',
    categoryIds: ['1', '2', '3', '8'],
    subCategories: [
      {
        id: '1',
        name: 'Áo Polo',
        fullName: 'ÁO POLO NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052318/torano_products/f1f9ptpvb4bgrzvfnd2r.png',
      },
      {
        id: '2',
        name: 'Áo Sơ Mi',
        fullName: 'ÁO SƠ MI NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052327/torano_products/eumg7jtq4pzvpcckzbjv.png',
      },
      {
        id: '3',
        name: 'Áo Thun',
        fullName: 'ÁO THUN NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052336/torano_products/nweb4rvxbh4shhm8wvwv.png',
      },
      {
        id: '8',
        name: 'Áo Khoác',
        fullName: 'ÁO KHOÁC NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052370/torano_products/me77iypivek1zselkehf.png',
      },
    ],
  },
  'quan-nam': {
    key: 'quan-nam',
    name: 'Quần Nam',
    title: 'BỘ SƯU TẬP QUẦN NAM',
    description: 'Các mẫu quần nam thời trang cao cấp từ Quần Short năng động đến Quần Âu sang trọng.',
    categoryIds: ['4', '5', '6', '7'],
    subCategories: [
      {
        id: '7',
        name: 'Quần Short',
        fullName: 'QUẦN SHORT NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052364/torano_products/au2d2lxgonra9uxr5wvj.png',
      },
      {
        id: '5',
        name: 'Quần Dài Kaki',
        fullName: 'QUẦN DÀI KAKI NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052350/torano_products/aqnra6gnstdqddgcfs50.png',
      },
      {
        id: '6',
        name: 'Quần Jeans',
        fullName: 'QUẦN JEANS NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052357/torano_products/hkuzmfhy0tok7zfcuzuq.jpg',
      },
      {
        id: '4',
        name: 'Quần Âu',
        fullName: 'QUẦN ÂU NAM',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052342/torano_products/erjagregrkh8thgi6hmh.jpg',
      },
    ],
  },
  'phu-kien': {
    key: 'phu-kien',
    name: 'Phụ Kiện',
    title: 'PHỤ KIỆN NAM',
    description: 'Phụ kiện thời trang nam tinh tế, tạo điểm nhấn hoàn hảo cho phong cách phái mạnh.',
    categoryIds: ['9'],
    subCategories: [
      {
        id: '9',
        name: 'Thắt lưng & Phụ kiện',
        fullName: 'THẮT LƯNG & PHỤ KIỆN',
        image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052379/torano_products/ewzikcjmehc02qyz8xg8.jpg',
      },
    ],
  },
}

export function findGroupByCategoryId(catId) {
  if (!catId) return null
  const strId = String(catId)
  for (const group of Object.values(DANH_MUC_GROUPS)) {
    if (group.categoryIds.includes(strId)) {
      return group
    }
  }
  return null
}

export function findSubCategoryById(catId) {
  if (!catId) return null
  const strId = String(catId)
  for (const group of Object.values(DANH_MUC_GROUPS)) {
    const sub = group.subCategories.find((s) => String(s.id) === strId)
    if (sub) {
      return { ...sub, groupKey: group.key, groupName: group.name }
    }
  }
  return null
}

