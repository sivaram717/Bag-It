const pool = require('../config/db');

exports.createOrder = async (req, res) => {
    const userId = req.user.id;
    const { items, address, phone, payment_method } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
    }

    if (!address || !phone) {
        return res.status(400).json({ message: 'Shipping address and phone number are required' });
    }

    const paymentMethod = payment_method || 'Cash on Delivery';

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        let calculatedTotal = 0;
        const verifiedItems = [];

        for (const item of items) {
            const qty = parseInt(item.quantity, 10);
            if (!qty || qty <= 0) {
                throw new Error('Invalid item quantity');
            }

            const [products] = await connection.query(
                'SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE',
                [item.id]
            );

            if (products.length === 0) {
                throw new Error(`Product ID ${item.id} not found`);
            }

            const product = products[0];
            if (product.stock < qty) {
                throw new Error(`Insufficient stock for ${product.name} (Available: ${product.stock})`);
            }

            calculatedTotal += Number(product.price) * qty;
            verifiedItems.push({ id: product.id, quantity: qty, price: product.price });

            await connection.query(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [qty, product.id]
            );
        }

        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total_amount, address, phone, payment_method) VALUES (?, ?, ?, ?, ?)',
            [userId, calculatedTotal, address, phone, paymentMethod]
        );
        const orderId = orderResult.insertId;

        for (const item of verifiedItems) {
            await connection.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.id, item.quantity, item.price]
            );
        }

        await connection.commit();
        res.status(201).json({
            message: 'Order placed successfully',
            orderId,
            totalAmount: calculatedTotal,
            paymentMethod
        });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ message: error.message });
    } finally {
        connection.release();
    }
};

exports.getUserOrders = async (req, res) => {
    const userId = req.user.id;

    try {
        const [orders] = await pool.query(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );

        for (const order of orders) {
            const [items] = await pool.query(
                `SELECT oi.product_id, oi.quantity, oi.price, p.name
                 FROM order_items oi
                 LEFT JOIN products p ON oi.product_id = p.id
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to load orders' });
    }
};

exports.cancelOrder = async (req, res) => {
    const userId = req.user.id;
    const orderId = req.params.id;

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [orders] = await connection.query(
            'SELECT id, status FROM orders WHERE id = ? AND user_id = ? FOR UPDATE',
            [orderId, userId]
        );

        if (orders.length === 0) {
            throw new Error('Order not found');
        }

        if (orders[0].status === 'Cancelled') {
            throw new Error('Order is already cancelled');
        }

        if (orders[0].status === 'Delivered') {
            throw new Error('Delivered orders cannot be cancelled');
        }

        // Restore product stock
        const [items] = await connection.query(
            'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
            [orderId]
        );

        for (const item of items) {
            await connection.query(
                'UPDATE products SET stock = stock + ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        // Update order status
        await connection.query(
            "UPDATE orders SET status = 'Cancelled' WHERE id = ?",
            [orderId]
        );

        await connection.commit();
        res.json({ message: 'Order cancelled successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ message: error.message });
    } finally {
        connection.release();
    }
};