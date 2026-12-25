const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use(express.static(path.join(__dirname, '../FRONTEND')));
app.get('/', (req,res)=>{
    res.send("BagIt Backend Running...");
});

const PORT=process.env.PORT||5000;

app.listen(PORT,()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});