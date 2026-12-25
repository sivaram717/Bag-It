CREATE DATABASE IF NOT EXISTS bagit_db;
USE bagit_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    image_url VARCHAR(255),
    images TEXT,
    stock INT DEFAULT 15,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_product_name (name),
    INDEX idx_product_category (category)
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

INSERT INTO products (name, description, price, category, image_url, images, stock) VALUES
-- Electronics
('Acer Laptop', 'Sleek performance laptop for work, study, and everyday multitasking.', 54999.00, 'Electronics', 'images/acer laptop front.webp', 'images/acer laptop front.webp,images/acer laptop describe.webp', 12),
('HP Laptop', 'Reliable business and student laptop with fast SSD storage and HD display.', 58999.00, 'Electronics', 'images/hp laptop front.webp', 'images/hp laptop front.webp,images/hp laptop back.webp,images/hp latop describe.webp', 10),
('LG Smart TV', '4K Ultra HD Smart LED TV with vivid colors and Dolby Audio.', 42999.00, 'Electronics', 'images/lg tv front.webp', 'images/lg tv front.webp,images/lg tv back.webp,images/lg tv describe.webp', 8),
('Sony Digital Camera', 'High-resolution mirrorless camera for crisp photography and 4K video.', 64999.00, 'Electronics', 'images/sony camera.webp', 'images/sony camera.webp', 7),
('Bluetooth Speaker', 'Portable wireless speaker with deep bass and 12-hour playtime.', 2999.00, 'Electronics', 'images/speaker front.webp', 'images/speaker front.webp,images/speaker back.webp,images/speaker describe.webp', 20),

-- Mobiles
('Apple iPhone', 'Flagship smartphone with Super Retina display and pro-grade dual camera.', 69999.00, 'Mobiles', 'images/iphone.webp', 'images/iphone.webp,images/iphone back.webp,images/iphone describe.webp', 15),
('Samsung Galaxy M06', '5G smartphone with massive battery life and smooth 90Hz display.', 11499.00, 'Mobiles', 'images/galaxy m06  front.webp', 'images/galaxy m06  front.webp,images/galaxy m06  back.webp,images/galaxy m06  describe.webp', 25),
('Oppo Smartphone', 'Fast-charging smartphone with AI portrait camera and sleek finish.', 18999.00, 'Mobiles', 'images/oppo front.webp', 'images/oppo front.webp,images/back oppo.webp,images/oppo describe.webp', 18),
('Vivo Smartphone', 'Slim 5G smartphone with ultra-clear night camera and AMOLED screen.', 21999.00, 'Mobiles', 'images/vivo front.webp', 'images/vivo front.webp,images/back vivo.webp,images/vivo describe.webp', 16),

-- Fashion
('Nike Running Shoes', 'Breathable mesh running shoes with cushioned sole for daily workouts.', 3999.00, 'Fashion', 'images/nike front.webp', 'images/nike front.webp,images/nike bak.webp,images/nike describe.webp', 22),
('Puma Sneakers', 'Lightweight everyday casual sneakers with durable rubber grip.', 3499.00, 'Fashion', 'images/puma front.webp', 'images/puma front.webp,images/puma back.webp,images/puma describe.webp', 20),
('Asian Sports Shoes', 'Comfortable walking and gym shoes with memory foam insole.', 1299.00, 'Fashion', 'images/asian front.webp', 'images/asian front.webp,images/asian back.webp,images/asian describe.webp', 30),
('Floral Casual Dress', 'Soft, breathable everyday dress tailored for all-day comfort.', 1599.00, 'Fashion', 'images/dress front.webp', 'images/dress front.webp,images/dress back.webp,images/dress side.webp', 18),
('Evening Midi Dress', 'Elegant fitted midi dress with modern cut and flowing fabric.', 1899.00, 'Fashion', 'images/dress2 front.webp', 'images/dress2 front.webp,images/dress2 back.webp,images/dress2 side.webp', 14),
('Men Casual Shirt', '100% cotton slim-fit casual shirt suitable for office or outings.', 1199.00, 'Fashion', 'images/shirt front.webp', 'images/shirt front.webp,images/shirt back.webp,images/shirt decribe.webp', 25),
('Classic Cotton T-Shirt', 'Soft crew-neck cotton t-shirt with durable stitching.', 699.00, 'Fashion', 'images/t shirt front.webp', 'images/t shirt front.webp,images/t shirt back.webp,images/t shirt bescibe.webp', 35),

-- Furniture & Home Appliances
('Modern Fabric Sofa', '3-seater cushioned living room sofa with sturdy wooden frame.', 24999.00, 'Furniture', 'images/sofa front.webp', 'images/sofa front.webp,images/sofa back.webp,images/sofa describe.webp', 5),
('Queen Size Bed', 'Solid wood queen-size bed frame with ergonomic headboard support.', 19999.00, 'Furniture', 'images/bed front.webp', 'images/bed front.webp,images/bed back.webp,images/bed describe.webp', 6),
('Home Wall Decor Set', 'Minimalist decorative accent piece to elevate living room walls.', 1499.00, 'Furniture', 'images/decor front.webp', 'images/decor front.webp,images/decor back.webp,images/decor describe.webp', 15),
('Digital Air Fryer', 'Oil-free rapid air fryer with digital temperature presets.', 4999.00, 'Home Appliances', 'images/air fryer front.webp', 'images/air fryer front.webp,images/air fryer back.webp,images/air fryer describe.webp', 14),
('Kitchen Mixer Grinder', '750W heavy-duty mixer grinder with 3 stainless steel jars.', 3299.00, 'Home Appliances', 'images/mixer front.webp', 'images/mixer front.webp,images/mixer back.webp,images/mixer describe.webp', 18),
('Vacuum Cleaner', 'High-suction bagless vacuum cleaner for floors, carpets, and sofas.', 4499.00, 'Home Appliances', 'images/vaccum cleaner front.webp', 'images/vaccum cleaner front.webp,images/vaccum cleaner back.webp,images/vaccum cleaner describe.webp', 12),

-- Accessories & Beauty
('Chronograph Analog Watch', 'Classic stainless steel wristwatch with water-resistant dial.', 2999.00, 'Accessories', 'images/watch.webp', 'images/watch.webp,images/watch back.webp,images/watch describe.webp', 20),
('Sport Digital Watch', 'Multifunction sport watch with stopwatch, alarm, and silicone strap.', 1999.00, 'Accessories', 'images/watch2.webp', 'images/watch2.webp,images/watch2 back.webp,images/watch2 front.webp', 24),
('UV Protection Sunglasses', 'Polarized lightweight sunglasses with 100% UV400 lens protection.', 999.00, 'Accessories', 'images/sunglasses front.webp', 'images/sunglasses front.webp,images/sunglasses side.webp,images/sunglasses.webp', 28),
('Luxury Eau De Parfum', 'Long-lasting fresh woody fragrance for everyday wear.', 1499.00, 'Beauty', 'images/perfume front.webp', 'images/perfume front.webp,images/perfume.webp,images/perfume describe.webp', 20),
('Hydrating Face Wash', 'Gentle daily cleanser for refreshed, oil-free skin.', 349.00, 'Beauty', 'images/face wash front.webp', 'images/face wash front.webp,images/face wash.webp,images/face wash describe.webp', 40),
('SPF 50 Sunscreen Gel', 'Non-greasy broad-spectrum UV protection sunscreen.', 449.00, 'Beauty', 'images/sunscreen front.webp', 'images/sunscreen front.webp,images/suncreen.webp,images/suncreen describe.webp', 35),
('Matte Lipstick & Makeup Kit', 'Complete everyday lip and face makeup essentials kit.', 1299.00, 'Beauty', 'images/makeup kit.webp', 'images/makeup kit.webp,images/lip stick.webp', 18),

-- Sports & Groceries
('SG Cricket Bat', 'Grade-A willow cricket bat with thick edges and comfortable grip.', 2499.00, 'Sports', 'images/sg bat front.webp', 'images/sg bat front.webp,images/sg bat back.webp,images/sg bat.webp', 15),
('Badminton Racket', 'Lightweight graphite badminton racket for fast smash control.', 1299.00, 'Sports', 'images/badminton.webp', 'images/badminton.webp,images/badminton back.webp,images/badminton describe.webp', 20),
('Pro Match Football', 'Machine-stitched all-weather size 5 football.', 899.00, 'Sports', 'images/foot ball.webp', 'images/foot ball.webp,images/football back.webp,images/football describe.webp', 25),
('Rubber Hex Dumbbell Set', 'Anti-slip home gym dumbbell pair for strength training.', 1599.00, 'Sports', 'images/dumbell.webp', 'images/dumbell.webp,images/dumbell describe.webp', 16),
('Non-Slip Yoga Mat', '6mm high-density cushioning mat for yoga and floor exercises.', 699.00, 'Sports', 'images/yogamat.webp', 'images/yogamat.webp', 30),
('Premium Basmati Rice (5kg)', 'Long-grain aged aromatic basmati rice.', 649.00, 'Groceries', 'images/basmati rice.webp', 'images/basmati rice.webp', 40),
('Whole Wheat Chakki Atta (5kg)', '100% whole grain stone-ground wheat flour.', 299.00, 'Groceries', 'images/atta.webp', 'images/atta.webp', 50),
('Mixed Dry Fruits Pack', 'Healthy assortment of almonds, cashews, and raisins.', 599.00, 'Groceries', 'images/dryfruits.webp', 'images/dryfruits.webp', 35),
('High-Protein Rolled Oats', 'Fiber-rich rolled oats for a nutritious breakfast.', 349.00, 'Groceries', 'images/protein oats.webp', 'images/protein oats.webp,images/oats.webp', 40),
('Organic Green Tea & Cooking Oil Combo', 'Antioxidant-rich green tea bags with cold-pressed cooking oil.', 499.00, 'Groceries', 'images/green tea.webp', 'images/green tea.webp,images/oil.webp', 30);
