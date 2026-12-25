// 《報攤》的專欄清單。要加新專欄，在這裡加一列，首頁和每個專欄的切換標籤就會自動出現。
// dir 資料夾；name 刊名；when 更新節奏；tint 封面底色；ink 封面字色；art 沒有主圖時用的圖
window.COLUMNS = [
  { dir: 'daily', name: '每日昱報', when: '每天早上換新', tint: '#ece2cb', ink: '#1c1816' },
  { dir: 'books', name: '週讀', when: '每週五換新', tint: '#2a6150', ink: '#f6eedb', art: 'books/art/lamp.webp' }
];
