const pool = require('../config/db');

exports.getProducts = async (req, res) => {
    try {
        const { search, category } = req.query;
        let sql = 'SELECT * FROM products WHERE 1=1';
        const params = [];

        if (category && category.trim() !== '') {
            sql += ' AND LOWER(category) = LOWER(?)';
            params.push(category.trim());
        }

        if (search && search.trim() !== '') {
            const words = search.trim().split(/\s+/);
            for (const word of words) {
                sql += ' AND (LOWER(name) LIKE LOWER(?) OR LOWER(category) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?))';
                const term = `%${word}%`;
                params.push(term, term, term);
            }
            // Rank exact/prefix name matches first, then name matches, then description matches
            sql += ' ORDER BY (LOWER(name) LIKE LOWER(?)) DESC, (LOWER(name) LIKE LOWER(?)) DESC, id ASC';
            params.push(`${search.trim()}%`, `%${search.trim()}%`);
        } else {
            sql += ' ORDER BY id ASC';
        }

        const [rows] = await pool.query(sql, params);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Product not found' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getProductReviews = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC',
            [req.params.id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addProductReview = async (req, res) => {
    try {
        const { user_name, rating, comment } = req.body;
        const productId = req.params.id;

        if (!user_name || !rating || !comment || !comment.trim()) {
            return res.status(400).json({ message: 'Name, rating, and review comment are required' });
        }

        await pool.query(
            'INSERT INTO reviews (product_id, user_name, rating, comment) VALUES (?, ?, ?, ?)',
            [productId, user_name.trim(), Number(rating), comment.trim()]
        );

        res.status(201).json({ message: 'Review submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
