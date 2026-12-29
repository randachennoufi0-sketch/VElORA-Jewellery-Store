import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();
const productSelect = `
  SELECT p.id, p.name, p.price, p.image, p.description, p.category_id,
         c.name AS category
  FROM products p LEFT JOIN categories c ON c.id = p.category_id
`;

router.get('/', async (req, res) => {
  try {
    const values = [];
    let where = '';
    if (req.query.category && req.query.category !== 'All') {
      values.push(req.query.category);
      where += ` WHERE c.name = $${values.length}`;
    }
    if (req.query.search) {
      values.push(`%${req.query.search}%`);
      where += where ? ` AND p.name ILIKE $${values.length}` : ` WHERE p.name ILIKE $${values.length}`;
    }
    const { rows } = await pool.query(`${productSelect}${where} ORDER BY p.id DESC`, values);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Could not load products.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(`${productSelect} WHERE p.id = $1`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Product not found.' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ message: 'Could not load product.' });
  }
});

router.post('/', async (req, res) => {
  const { name, price, image, description = '', category_id } = req.body;
  if (!name || price === undefined || !image || !category_id) {
    return res.status(400).json({ message: 'Name, price, image and category are required.' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO products(name, price, image, description, category_id)
       VALUES($1,$2,$3,$4,$5) RETURNING *`,
      [name, price, image, description, category_id]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ message: 'Could not create product.' });
  }
});

router.put('/:id', async (req, res) => {
  const { name, price, image, description = '', category_id } = req.body;
  if (!name || price === undefined || !image || !category_id) {
    return res.status(400).json({ message: 'Name, price, image and category are required.' });
  }
  try {
    const { rows } = await pool.query(
      `UPDATE products SET name=$1, price=$2, image=$3, description=$4, category_id=$5
       WHERE id=$6 RETURNING *`,
      [name, price, image, description, category_id, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Product not found.' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ message: 'Could not update product.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM products WHERE id=$1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch {
    res.status(500).json({ message: 'Could not delete product.' });
  }
});

export default router;
