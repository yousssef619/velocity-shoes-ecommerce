USE velocity_db;
GO

-- 1. Customers (12 customers)
INSERT INTO customer (first_name, last_name, email, password_hash, phone, status) VALUES
(N'Omar',    N'Hassan',   N'omar.hassan@example.com',   N'$2b$12$hashed_pw_01_omar_hassan_velocity',   N'+201012345001', 'active'),
(N'Sara',    N'Mahmoud',  N'sara.mahmoud@example.com',  N'$2b$12$hashed_pw_02_sara_mahmoud_velocity',  N'+201012345002', 'active'),
(N'Youssef', N'El-Sayed', N'youssef.sayed@example.com', N'$2b$12$hashed_pw_03_youssef_sayed_velocity', N'+201012345003', 'active'),
(N'Mona',    N'Tarek',    N'mona.tarek@example.com',    N'$2b$12$hashed_pw_04_mona_tarek_velocity',    N'+201012345004', 'active'),
(N'Karim',   N'Mostafa',  N'karim.mostafa@example.com', N'$2b$12$hashed_pw_05_karim_mostafa_velocity', N'+201012345005', 'active'),
(N'Nour',    N'Ashraf',   N'nour.ashraf@example.com',   N'$2b$12$hashed_pw_06_nour_ashraf_velocity',   N'+201012345006', 'active'),
(N'Ziad',    N'Kamal',    N'ziad.kamal@example.com',    N'$2b$12$hashed_pw_07_ziad_kamal_velocity',    N'+201012345007', 'active'),
(N'Salma',   N'Ibrahim',  N'salma.ibrahim@example.com', N'$2b$12$hashed_pw_08_salma_ibrahim_velocity', N'+201012345008', 'active'),
(N'Adham',   N'Nabil',    N'adham.nabil@example.com',   N'$2b$12$hashed_pw_09_adham_nabil_velocity',   N'+201012345009', 'active'),
(N'Dina',    N'Samir',    N'dina.samir@example.com',    N'$2b$12$hashed_pw_10_dina_samir_velocity',    N'+201012345010', 'active'),
(N'Hossam',  N'Gamal',    N'hossam.gamal@example.com',  N'$2b$12$hashed_pw_11_hossam_gamal_velocity',  N'+201012345011', 'inactive'),
(N'Farida',  N'Ramy',     N'farida.ramy@example.com',   N'$2b$12$hashed_pw_12_farida_ramy_velocity',   N'+201012345012', 'active');
GO

-- 2. Admins (10 admins)
INSERT INTO admin (first_name, last_name, email, password_hash, role, status) VALUES
(N'Yousef',  N'Osama',  N'yousef.osama@velocity.store',  N'$2b$12$admin_pw_01_yousef_osama_vel',  N'super_admin',      'active'),
(N'Keroles', N'Wageh',  N'keroles.wageh@velocity.store', N'$2b$12$admin_pw_02_keroles_wageh_vel', N'catalog_manager',  'active'),
(N'Beshoy',  N'Remon',  N'beshoy.remon@velocity.store',  N'$2b$12$admin_pw_03_beshoy_remon_vel',  N'order_manager',    'active'),
(N'Anton',   N'Ehab',   N'anton.ehab@velocity.store',    N'$2b$12$admin_pw_04_anton_ehab_vel',    N'inventory_manager','active'),
(N'Veny',    N'Jozef',  N'veny.jozef@velocity.store',    N'$2b$12$admin_pw_05_veny_jozef_vel',    N'promo_manager',    'active'),
(N'Mariam',  N'Hany',   N'mariam.hany@velocity.store',   N'$2b$12$admin_pw_06_mariam_hany_vel',   N'support_admin',    'active'),
(N'Tamer',   N'Adel',   N'tamer.adel@velocity.store',    N'$2b$12$admin_pw_07_tamer_adel_vel',    N'catalog_manager',  'active'),
(N'Rana',    N'Wael',   N'rana.wael@velocity.store',     N'$2b$12$admin_pw_08_rana_wael_vel',     N'order_manager',    'active'),
(N'Sherif',  N'Magdy',  N'sherif.magdy@velocity.store',  N'$2b$12$admin_pw_09_sherif_magdy_vel',  N'inventory_manager','active'),
(N'Laila',   N'Sherif', N'laila.sherif@velocity.store',  N'$2b$12$admin_pw_10_laila_sherif_vel',  N'support_admin',    'active');
GO

-- 3. Categories (6 categories -> meets 5+ categories)
INSERT INTO category (name, description, image_path) VALUES
(N'Running Shoes',       N'Lightweight and cushioned shoes built for road and track running.', N'/images/categories/running-shoes.jpg'),
(N'Sneakers',            N'Everyday street-style sneakers combining comfort and modern design.', N'/images/categories/sneakers.jpg'),
(N'Gym & Training',      N'Stable and breathable footwear engineered for workouts and lifting.', N'/images/categories/gym-training.jpg'),
(N'Casual Footwear',     N'Relaxed daily shoes for all-day comfort and walking.',              N'/images/categories/casual-footwear.jpg'),
(N'Sports Accessories',  N'Performance socks, gym bags, bottle holders, and training gear.', N'/images/categories/sports-accessories.jpg'),
(N'Limited Editions',    N'Exclusive drops and high-performance seasonal collaborations.',    N'/images/categories/limited-editions.jpg');
GO

-- 4. Brands (10 brands)
INSERT INTO brand (name, description) VALUES
(N'Nike',        N'Global athletic footwear and performance equipment brand.'),
(N'Adidas',      N'Sportswear brand known for running, training, and lifestyle shoes.'),
(N'Puma',        N'Athletic and casual footwear brand focused on speed and style.'),
(N'New Balance', N'Footwear brand recognized for cushioning, support, and heritage runners.'),
(N'ASICS',       N'Performance running brand focused on stability and impact absorption.'),
(N'Under Armour',N'Athletic performance brand for training and running gear.'),
(N'Reebok',      N'Training, fitness, and classic lifestyle footwear brand.'),
(N'Hoka',        N'Max-cushion road and trail running footwear brand.'),
(N'Saucony',     N'Dedicated running shoes and athletic apparel brand.'),
(N'Velocity Pro',N'VELOCITY in-house performance line for everyday athletes.');
GO

-- 5. Sizes (10 sizes)
INSERT INTO size (size_value, size_system) VALUES
(N'38',   'EU'),
(N'39',   'EU'),
(N'40',   'EU'),
(N'41',   'EU'),
(N'42',   'EU'),
(N'43',   'EU'),
(N'44',   'EU'),
(N'45',   'EU'),
(N'One Size', 'INT'),
(N'L',    'INT');
GO

-- 6. Colors (10 colors)
INSERT INTO color (name, hex_code) VALUES
(N'Obsidian Black', '#111111'),
(N'Pure White',     '#FFFFFF'),
(N'Crimson Red',    '#D92B2B'),
(N'Electric Blue',  '#1E6BFF'),
(N'Forest Green',   '#1F7A4C'),
(N'Solar Yellow',   '#F4B400'),
(N'Slate Gray',     '#5C6670'),
(N'Sandstone',      '#C8B39B'),
(N'Midnight Navy',  '#162447'),
(N'Coral Orange',   '#F26430');
GO

-- 7. Coupons (10 coupons)
INSERT INTO coupon (code, discount_type, discount_value, minimum_order_amount, start_date, expiry_date, status) VALUES
(N'VEL10',       'percentage', 10.00,  1000.00, '2026-01-01T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'RUN20',       'percentage', 20.00,  2500.00, '2026-02-01T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'SAVE250',     'fixed',      250.00, 1500.00, '2026-01-15T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'WELCOME15',   'percentage', 15.00,  800.00,  '2026-01-01T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'GYM500',      'fixed',      500.00, 3500.00, '2026-03-01T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'SPRING12',    'percentage', 12.00,  1200.00, '2026-03-01T00:00:00', '2026-06-30T23:59:59', 'expired'),
(N'FLASH150',    'fixed',      150.00, 1000.00, '2026-05-01T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'MEMBER25',    'percentage', 25.00,  4000.00, '2026-01-01T00:00:00', '2026-12-31T23:59:59', 'active'),
(N'SUMMER300',   'fixed',      300.00, 2000.00, '2026-06-01T00:00:00', '2026-09-30T23:59:59', 'expired'),
(N'GEAR10',      'percentage', 10.00,  500.00,  '2026-04-01T00:00:00', '2026-12-31T23:59:59', 'inactive');
GO

-- 8. Addresses (14 addresses across customers)
INSERT INTO address (customer_id, street, apartment, city, state, postal_code, country, is_default) VALUES
(1,  N'15 El-Tahrir Street',        N'Apt 4B',   N'Cairo',          N'Cairo',          N'11511', N'Egypt', 1),
(1,  N'8 Nile Corniche Road',       N'Floor 7',  N'Maadi, Cairo',   N'Cairo',          N'11728', N'Egypt', 0),
(2,  N'24 Fouad Street',            N'Apt 12',   N'Alexandria',     N'Alexandria',     N'21519', N'Egypt', 1),
(3,  N'11 El-Gezira Street',        N'Apt 3',    N'Zamalek, Cairo', N'Cairo',          N'11211', N'Egypt', 1),
(4,  N'42 Taha Hussein Street',     N'Apt 9A',   N'Minya',          N'Minya',          N'61111', N'Egypt', 1),
(5,  N'7 Mossadak Street',          N'Apt 6',    N'Dokki, Giza',    N'Giza',           N'12311', N'Egypt', 1),
(6,  N'19 Abbas El-Akkad Street',   N'Apt 15',   N'Nasr City',      N'Cairo',          N'11765', N'Egypt', 1),
(7,  N'33 El-Bahr El-Azam Street',  N'Apt 2',    N'Giza',           N'Giza',           N'12511', N'Egypt', 1),
(8,  N'5 Stanley Bay Road',         N'Villa 5',  N'Alexandria',     N'Alexandria',     N'21411', N'Egypt', 1),
(9,  N'28 El-Gomhouria Street',     N'Apt 8',    N'Assiut',         N'Assiut',         N'71515', N'Egypt', 1),
(10, N'60 90th Street',             N'Apt 11C',  N'New Cairo',      N'Cairo',          N'11835', N'Egypt', 1),
(10, N'12 Rehab District Phase 2',  N'Apt 5',    N'New Cairo',      N'Cairo',          N'11845', N'Egypt', 0),
(11, N'9 El-Horreya Avenue',        N'Apt 1',    N'Mansoura',       N'Dakahlia',       N'35511', N'Egypt', 1),
(12, N'17 El-Salam Street',         N'Apt 7D',   N'6th of October', N'Giza',           N'12566', N'Egypt', 1);
GO

-- 9. Products (22 products across 6 categories -> meets 20+ products and 5+ categories)
INSERT INTO product (category_id, brand_id, admin_id, name, description, price, material, weight, cushioning, status) VALUES
(1, 1,  2, N'Nike Pegasus 41 Road Runner',      N'Responsive daily road running shoe with dual air pods.',          4850.00, N'Engineered Mesh', 278.00, N'Air Zoom + ReactX',     'active'),
(1, 2,  2, N'Adidas Adizero Boston 12',         N'Lightweight tempo and marathon trainer with energy rods.',       5400.00, N'Celestial Mesh',  262.00, N'Lightstrike Pro',       'active'),
(1, 5,  7, N'ASICS Gel-Nimbus 26',              N'Plush long-distance running shoe with maximum shock absorb.',  5900.00, N'Knit Mesh',       304.00, N'FF Blast+ Eco & Gel',   'active'),
(1, 8,  7, N'Hoka Clifton 9',                   N'Ultra-cushioned neutral road runner with smooth meta-rocker.',  5200.00, N'Breathable Mesh', 248.00, N'Compression EVA',       'active'),
(1, 9,  2, N'Saucony Ride 17',                  N'Balanced everyday running shoe with durable outsole.',           4300.00, N'FormFit Mesh',    282.00, N'PWRRUN+',               'active'),
(2, 1,  2, N'Nike Dunk Low Retro',              N'Classic low-top sneaker with crisp leather overlays.',          4200.00, N'Full-Grain Leather',365.00, N'Foam Midsole',          'active'),
(2, 2,  7, N'Adidas Samba OG',                  N'Iconic low-profile sneaker with suede accents and gum sole.',  3950.00, N'Leather & Suede', 340.00, N'Low-Profile EVA',       'active'),
(2, 4,  2, N'New Balance 530 Mesh Runner',      N'Retro-inspired lifestyle sneaker with segmented cushioning.',   3800.00, N'Mesh & Synthetic',310.00, N'ABZORB Cushioning',     'active'),
(2, 3,  7, N'Puma Palermo Street',              N'Terrace-inspired sneaker with clean stitched detailing.',        3300.00, N'Suede & Leather', 330.00, N'Die-Cut EVA',           'active'),
(2, 7,  7, N'Reebok Club C 85 Vintage',         N'Minimalist court sneaker with soft garment leather upper.',     3100.00, N'Garment Leather', 325.00, N'EVA Midsole',           'active'),
(3, 6,  4, N'Under Armour Charged Commit TR 4', N'Cross-training shoe built for stability and agility drills.',    3600.00, N'Mesh & Leather',  295.00, N'Charged Cushioning',    'active'),
(3, 1,  4, N'Nike Metcon 9 Training',           N'Durable gym shoe with wide heel for heavy lifting.',           5100.00, N'Ripstop Mesh',    390.00, N'Dual-Density Foam',     'active'),
(3, 7,  4, N'Reebok Nano X4',                   N'Versatile fitness shoe for conditioning, sleds, and lifting.', 4600.00, N'Flexweave Knit',  320.00, N'Floatride Energy',      'active'),
(3, 10, 4, N'Velocity Pro Turf Trainer',        N'High-traction workout shoe for turf and sled sessions.',        2750.00, N'Reinforced Mesh', 315.00, N'High-Rebound EVA',      'active'),
(4, 4,  2, N'New Balance Fresh Foam Roav',      N'Slip-friendly daily walking shoe for effortless errands.',       2900.00, N'Knit Textile',    255.00, N'Fresh Foam',            'active'),
(4, 3,  7, N'Puma Softride Enzo Daily',         N'Soft-step casual shoe for relaxed everyday movement.',          2450.00, N'Textile & TPU',   240.00, N'Softride Foam',         'active'),
(4, 10, 2, N'Velocity Pro Cloud Slide',         N'Ergonomic recovery and casual slide for post-training rest.',    950.00, N'Injection EVA',   185.00, N'Dual-Density Cloud',    'active'),
(5, 10, 9, N'Velocity Pro Crew Socks (3-Pack)', N'Moisture-wicking athletic crew socks with arch support.',        450.00, N'Cotton & Elastane', 90.00, N'Padded Heel & Toe',     'active'),
(5, 2,  9, N'Adidas Training Duffel Bag M',     N'Spacious gym bag with separate ventilated shoe compartment.',    1650.00, N'Recycled Polyester',520.00, N'Padded Shoulder Strap', 'active'),
(5, 6,  9, N'Under Armour Insulated Flask 750ml',N'Stainless steel sports bottle keeping drinks cold for hours.',   850.00, N'Stainless Steel', 310.00, NULL,                    'active'),
(6, 8,  2, N'Hoka Rocket X 2 Carbon Edition',   N'Race-day carbon-plated running shoe in limited colorway.',     7800.00, N'Technical Mesh',  215.00, N'PEBA Core Cushioning',  'active'),
(6, 1,  2, N'Nike Air Max 1 Masterwork Drop',   N'Limited-edition collector sneaker with premium nubuck panels.',  6800.00, N'Nubuck & Mesh',   355.00, N'Visible Max Air',       'active');
GO

-- 10. Product Variants (26 variants -> each product has at least 1 variant)
INSERT INTO product_variant (product_id, size_id, color_id, sku, stock_quantity) VALUES
(1,  5,  1,  N'VEL-PEG41-42-BLK', 18),
(1,  6,  4,  N'VEL-PEG41-43-BLU', 4),   -- low stock
(2,  5,  2,  N'VEL-BOS12-42-WHT', 14),
(3,  6,  7,  N'VEL-NIM26-43-GRY', 9),
(4,  4,  9,  N'VEL-CLF9-41-NVY',  16),
(5,  7,  3,  N'VEL-RID17-44-RED', 3),   -- low stock
(6,  3,  1,  N'VEL-DNK01-40-BLK', 22),
(6,  5,  2,  N'VEL-DNK01-42-WHT', 11),
(7,  4,  1,  N'VEL-SMB01-41-BLK', 25),
(8,  5,  8,  N'VEL-NB530-42-SND', 15),
(9,  3,  5,  N'VEL-PLM01-40-GRN', 12),
(10, 4,  2,  N'VEL-CLB85-41-WHT', 19),
(11, 6,  1,  N'VEL-UACMT-43-BLK', 13),
(12, 7,  7,  N'VEL-MET09-44-GRY', 5),   -- low stock
(13, 5,  4,  N'VEL-NANO4-42-BLU', 10),
(14, 6,  1,  N'VEL-VPTR-43-BLK',  20),
(15, 3,  8,  N'VEL-NBRV-40-SND',  17),
(16, 4,  9,  N'VEL-PMENZ-41-NVY', 21),
(17, 5,  1,  N'VEL-VPCLD-42-BLK', 30),
(18, 9,  2,  N'VEL-VPSCK-OS-WHT', 45),
(19, 10, 1,  N'VEL-ADBAG-L-BLK',  12),
(20, 9,  4,  N'VEL-UABTL-OS-BLU', 28),
(21, 6,  6,  N'VEL-HKRX2-43-YEL', 2),   -- low stock
(22, 5,  10, N'VEL-AM1MW-42-CRL', 6),
(1,  7,  1,  N'VEL-PEG41-44-BLK', 8),
(7,  5,  2,  N'VEL-SMB01-42-WHT', 7);
GO

-- 11. Product Images (22 primary images + extra images)
INSERT INTO product_image (product_id, color_id, image_path, is_primary, display_order) VALUES
(1,  1,  N'/images/products/nike-pegasus-41-black-1.jpg',  1, 1),
(1,  4,  N'/images/products/nike-pegasus-41-blue-2.jpg',   0, 2),
(2,  2,  N'/images/products/adidas-boston-12-white-1.jpg', 1, 1),
(3,  7,  N'/images/products/asics-nimbus-26-gray-1.jpg',   1, 1),
(4,  9,  N'/images/products/hoka-clifton-9-navy-1.jpg',    1, 1),
(5,  3,  N'/images/products/saucony-ride-17-red-1.jpg',    1, 1),
(6,  1,  N'/images/products/nike-dunk-low-black-1.jpg',    1, 1),
(7,  1,  N'/images/products/adidas-samba-og-black-1.jpg',  1, 1),
(8,  8,  N'/images/products/nb-530-sandstone-1.jpg',       1, 1),
(9,  5,  N'/images/products/puma-palermo-green-1.jpg',     1, 1),
(10, 2,  N'/images/products/reebok-club-c-white-1.jpg',    1, 1),
(11, 1,  N'/images/products/ua-commit-tr4-black-1.jpg',    1, 1),
(12, 7,  N'/images/products/nike-metcon-9-gray-1.jpg',     1, 1),
(13, 4,  N'/images/products/reebok-nano-x4-blue-1.jpg',    1, 1),
(14, 1,  N'/images/products/velocity-turf-black-1.jpg',    1, 1),
(15, 8,  N'/images/products/nb-roav-sandstone-1.jpg',      1, 1),
(16, 9,  N'/images/products/puma-softride-navy-1.jpg',     1, 1),
(17, 1,  N'/images/products/velocity-slide-black-1.jpg',   1, 1),
(18, 2,  N'/images/products/velocity-socks-white-1.jpg',   1, 1),
(19, 1,  N'/images/products/adidas-duffel-black-1.jpg',    1, 1),
(20, 4,  N'/images/products/ua-flask-blue-1.jpg',          1, 1),
(21, 6,  N'/images/products/hoka-rocket-x2-yellow-1.jpg',  1, 1),
(22, 10, N'/images/products/nike-air-max-1-coral-1.jpg',   1, 1);
GO

-- 12. Carts (10 carts -> max one per customer)
INSERT INTO cart (customer_id, coupon_id) VALUES
(1,  1),
(2,  NULL),
(3,  2),
(4,  NULL),
(5,  3),
(6,  NULL),
(7,  4),
(8,  NULL),
(9,  NULL),
(10, 5);
GO

-- 13. Cart Items (12 cart items)
INSERT INTO cart_item (cart_id, variant_id, quantity) VALUES
(1, 1,  1),
(1, 18, 2),
(2, 3,  1),
(3, 4,  1),
(4, 7,  1),
(5, 12, 1),
(6, 10, 1),
(7, 15, 2),
(8, 19, 1),
(9, 20, 1),
(10,13, 1),
(10,18, 1);
GO

-- 14. Orders (16 orders -> meets 15+ orders)
INSERT INTO [order] (customer_id, address_id, coupon_id, order_date, status, subtotal, discount_amount, tax_amount, shipping_cost, total_amount) VALUES
(1,  1,  1,    '2026-06-12T14:20:00', 'delivered',  4850.00, 485.00, 611.10, 80.00, 5056.10),
(2,  3,  NULL, '2026-06-25T11:05:00', 'delivered',  5400.00, 0.00,   756.00, 80.00, 6236.00),
(3,  4,  2,    '2026-07-08T16:40:00', 'delivered',  5900.00, 1180.00,660.80, 80.00, 5460.80),
(4,  5,  NULL, '2026-07-19T13:15:00', 'delivered',  4200.00, 0.00,   588.00, 90.00, 4878.00),
(5,  6,  3,    '2026-08-03T18:50:00', 'delivered',  5100.00, 250.00, 679.00, 80.00, 5609.00),
(6,  7,  NULL, '2026-08-14T10:30:00', 'shipped',    3800.00, 0.00,   532.00, 80.00, 4412.00),
(7,  8,  4,    '2026-08-29T20:10:00', 'delivered',  3950.00, 592.50, 470.05, 80.00, 3907.55),
(8,  9,  NULL, '2026-09-06T12:45:00', 'processing', 3600.00, 0.00,   504.00, 90.00, 4194.00),
(9,  10, NULL, '2026-09-18T15:25:00', 'delivered',  2900.00, 0.00,   406.00, 90.00, 3396.00),
(10, 11, 5,    '2026-10-02T17:00:00', 'delivered',  7800.00, 500.00, 1022.00,0.00,  8322.00),
(1,  2,  NULL, '2026-10-15T19:35:00', 'delivered',  4300.00, 0.00,   602.00, 80.00, 4982.00),
(3,  4,  NULL, '2026-10-28T09:50:00', 'confirmed',  3300.00, 0.00,   462.00, 80.00, 3842.00),
(5,  6,  NULL, '2026-11-05T14:10:00', 'delivered',  4600.00, 0.00,   644.00, 80.00, 5324.00),
(6,  7,  7,    '2026-11-16T16:05:00', 'delivered',  3100.00, 150.00, 413.00, 80.00, 3443.00),
(10, 12, NULL, '2026-11-24T21:20:00', 'delivered',  6800.00, 0.00,   952.00, 0.00,  7752.00),
(12, 14, NULL, '2026-12-02T13:00:00', 'pending',    2450.00, 0.00,   343.00, 80.00, 2873.00);
GO

-- 15. Order Items (18 order items across the 16 orders)
INSERT INTO order_item (order_id, variant_id, quantity, unit_price, subtotal) VALUES
(1,  1,  1, 4850.00, 4850.00),
(2,  3,  1, 5400.00, 5400.00),
(3,  4,  1, 5900.00, 5900.00),
(4,  7,  1, 4200.00, 4200.00),
(5,  14, 1, 5100.00, 5100.00),
(6,  10, 1, 3800.00, 3800.00),
(7,  9,  1, 3950.00, 3950.00),
(8,  13, 1, 3600.00, 3600.00),
(9,  17, 1, 2900.00, 2900.00),
(10, 23, 1, 7800.00, 7800.00),
(11, 6,  1, 4300.00, 4300.00),
(12, 11, 1, 3300.00, 3300.00),
(13, 15, 1, 4600.00, 4600.00),
(14, 12, 1, 3100.00, 3100.00),
(15, 24, 1, 6800.00, 6800.00),
(16, 18, 1, 2450.00, 2450.00),
(1,  20, 1, 450.00,  450.00),
(10, 21, 1, 1650.00, 1650.00);
GO

-- 16. Payments (16 payment records)
INSERT INTO payment (order_id, payment_method, amount, payment_status, payment_date, transaction_reference) VALUES
(1,  'credit_card',      5056.10, 'paid',     '2026-06-12T14:22:00', N'TXN-VEL-10001'),
(2,  'cash_on_delivery', 6236.00, 'paid',     '2026-06-28T15:10:00', N'COD-VEL-10002'),
(3,  'debit_card',       5460.80, 'paid',     '2026-07-08T16:42:00', N'TXN-VEL-10003'),
(4,  'cash_on_delivery', 4878.00, 'paid',     '2026-07-22T12:00:00', N'COD-VEL-10004'),
(5,  'wallet',           5609.00, 'paid',     '2026-08-03T18:52:00', N'WLT-VEL-10005'),
(6,  'credit_card',      4412.00, 'paid',     '2026-08-14T10:32:00', N'TXN-VEL-10006'),
(7,  'cash_on_delivery', 3907.55, 'paid',     '2026-09-01T14:40:00', N'COD-VEL-10007'),
(8,  'credit_card',      4194.00, 'paid',     '2026-09-06T12:47:00', N'TXN-VEL-10008'),
(9,  'cash_on_delivery', 3396.00, 'paid',     '2026-09-21T16:15:00', N'COD-VEL-10009'),
(10, 'credit_card',      8322.00, 'paid',     '2026-10-02T17:03:00', N'TXN-VEL-10010'),
(11, 'debit_card',       4982.00, 'paid',     '2026-10-15T19:37:00', N'TXN-VEL-10011'),
(12, 'wallet',           3842.00, 'paid',     '2026-10-28T09:52:00', N'WLT-VEL-10012'),
(13, 'credit_card',      5324.00, 'paid',     '2026-11-05T14:12:00', N'TXN-VEL-10013'),
(14, 'cash_on_delivery', 3443.00, 'paid',     '2026-11-19T11:30:00', N'COD-VEL-10014'),
(15, 'credit_card',      7752.00, 'paid',     '2026-11-24T21:22:00', N'TXN-VEL-10015'),
(16, 'cash_on_delivery', 2873.00, 'pending',  NULL,                  N'COD-VEL-10016');
GO

-- 17. Reviews (12 reviews)
INSERT INTO review (customer_id, product_id, rating, title, comment) VALUES
(1,  1,  5, N'Great daily runner',       N'Very comfortable for 10K road runs and breathes well.'),
(2,  2,  5, N'Fast and responsive',      N'Lightstrike Pro gives awesome bounce during tempo days.'),
(3,  3,  4, N'Super plush cushioning',   N'Ideal for long recovery runs without joint fatigue.'),
(4,  6,  5, N'Clean classic look',       N'Matches almost every outfit and feels sturdy.'),
(5,  12, 5, N'Rock solid for lifting',   N'Great heel stability during squats and gym circuits.'),
(6,  8,  4, N'Light and comfy all day',  N'Very easy to wear from morning commute to evening.'),
(7,  7,  5, N'Timeless street sneaker',  N'Great build quality and classic silhouette.'),
(9,  15, 4, N'Smooth everyday walker',   N'Soft foam underfoot for long days on your feet.'),
(10, 21, 5, N'Race-day rocket',          N'Super lightweight and snappy on fast paces.'),
(1,  18, 4, N'Solid training socks',     N'Stay in place well during workouts.'),
(3,  5,  4, N'Reliable neutral shoe',    N'Good grip and steady ride on asphalt.'),
(10, 22, 5, N'Collector favorite',       N'Premium materials and standout colorway.');
GO
