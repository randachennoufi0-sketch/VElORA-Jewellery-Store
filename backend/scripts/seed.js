import { pool } from '../src/db.js';

const products = [
  ['Luna Gold Necklace', 8900, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85', 'A delicate gold necklace made for everyday elegance.', 'Necklaces'],
  ['Pearl Drop Earrings', 6200, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85', 'Soft luminous pearls with a modern silhouette.', 'Earrings'],
  ['Sculpted Gold Ring', 5400, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85', 'A sculptural ring with a timeless golden finish.', 'Rings'],
  ['Golden Hour Bracelet', 7600, 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85', 'A refined bracelet to stack or wear on its own.', 'Bracelets'],
  ['Dainty Layering Chain', 7100, 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85', 'An effortless chain for your layered look.', 'Necklaces'],
  ['Classic Mini Hoops', 4800, 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=900&q=85', 'Everyday hoops with a subtle polished shine.', 'Earrings'],
  ['Solitaire Statement Ring', 9500, 'https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&w=900&q=85', 'A graceful statement piece for special moments.', 'Rings'],
  ['Pearl Charm Bracelet', 6800, 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85', 'Tiny pearls and warm gold details.', 'Bracelets']
];

try {
  for (const [name, price, image, description, category] of products) {
    const cat = await pool.query('SELECT id FROM categories WHERE name=$1', [category]);
   await pool.query(
  `INSERT INTO products(name, price, image, description, category_id)
   SELECT $1::varchar(160), $2::numeric(10,2), $3::text, $4::text, $5::integer
   WHERE NOT EXISTS (
     SELECT 1 FROM products WHERE name = $1::varchar(160)
   )`,
  [name, price, image, description, cat.rows[0].id]
);
  }
  console.log('Sample products added.');
} catch (error) {
  console.error(error.message);
} finally {
  await pool.end();
}
