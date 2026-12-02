// Fallback from category 2 in backend/torano_seed_full_system.sql.
// Live API products take precedence; these rows keep the homepage populated
// until the product seed is loaded into the connected database.
export const seedSoMiProducts = [
  {
    id: 5,
    name: 'Sơ mi ngắn tay trơn HSTB301',
    img: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052327/torano_products/eumg7jtq4pzvpcckzbjv.png',
    price: 650000,
    stockByColorSize: { '12:1': 2, '12:2': 1, '12:3': 25, '12:4': 25, '12:5': 2, '1:1': 1, '1:2': 1, '1:3': 1, '1:4': 25, '1:5': 2, '9:1': 1, '9:2': 1, '9:3': 1, '9:4': 25, '9:5': 3, '4:1': 1, '4:2': 3, '4:3': 25, '4:4': 2, '4:5': 7 },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [{ name: 'Xám rêu nhạt', hex: '#a4aa9c' }, { name: 'Xám nhạt', hex: '#c5cbd0' }, { name: 'Xanh da trời', hex: '#91aec9' }, { name: 'Trắng', hex: '#f4f4f4' }],
  },
  {
    id: 6,
    name: 'Sơ mi dài tay trơn HATB301',
    img: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052330/torano_products/ortpxkwc83haccaim2hu.png',
    price: 690000,
    stockByColorSize: { '13:1': 1, '13:2': 4, '13:3': 6, '13:4': 9, '13:5': 3, '12:1': 2, '12:2': 3, '12:3': 8, '12:4': 6, '12:5': 3, '1:1': 2, '1:2': 3, '1:3': 7, '1:4': 10, '1:5': 6, '9:1': 1, '9:2': 3, '9:3': 1, '9:4': 7, '9:5': 4, '4:1': 25, '4:2': 15, '4:3': 11, '4:4': 13, '4:5': 8 },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [{ name: 'Xám rêu', hex: '#8d9185' }, { name: 'Xám nhạt', hex: '#c5cbd0' }, { name: 'Xanh da trời', hex: '#91aec9' }, { name: 'Trắng', hex: '#f4f4f4' }, { name: 'Xám rêu nhạt', hex: '#a4aa9c' }],
  },
  {
    id: 7,
    name: 'Sơ mi ngắn tay họa tiết HSTB808',
    img: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052332/torano_products/rwc8xidvxbjdzm2uendr.png',
    price: 550000,
    stockByColorSize: { '14:1': 1, '14:2': 25, '14:3': 2, '14:4': 1, '14:5': 1 },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [{ name: 'Phối Trắng - Xanh Navy', hex: '#91aec9' }],
  },
  {
    id: 8,
    name: 'Sơ mi ngắn tay họa tiết HSTB803',
    img: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052334/torano_products/cdrmovmnuqq6pb1eq8jo.png',
    price: 550000,
    stockByColorSize: { '15:1': 1, '15:2': 25, '15:3': 25, '15:4': 2, '15:5': 1 },
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [{ name: 'Phối đen - trắng', hex: '#707070' }],
  },
]
