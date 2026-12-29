import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.post('/', async (req, res) => {
  const { customer_name, phone, address, items } = req.body;
  if (!customer_name || !phone || !address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Please provide your contact details and cart items.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let total = 0;
    const verifiedItems = [];

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Invalid quantity');
      const result = await client.query('SELECT id, name, price FROM products WHERE id=$1', [item.product_id]);
      if (!result.rows[0]) throw new Error('A product in your cart no longer exists.');
      const product = result.rows[0];
      total += Number(product.price) * quantity;
      verifiedItems.push({ ...product, quantity });
    }

    const orderResult = await client.query(
      'INSERT INTO orders(customer_name, phone, address, total) VALUES($1,$2,$3,$4) RETURNING id,total',
      [customer_name, phone, address, total]
    );
    const order = orderResult.rows[0];

    for (const item of verifiedItems) {
      await client.query(
        `INSERT INTO order_items(order_id, product_id, product_name, quantity, unit_price)
         VALUES($1,$2,$3,$4,$5)`,
        [order.id, item.id, item.name, item.quantity, item.price]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ message: 'Order placed successfully!', order_id: order.id, total: order.total });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ message: error.message || 'Could not place order.' });
  } finally {
    client.release();
  }
});

export default router;
