-- Seed Data for Aura Gallery
-- Password for all seeded users is: password123
-- Bcrypt hash for password123: $2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS

-- 1. Insert Users
INSERT INTO users (id, name, email, password_hash, role) VALUES
('a0000000-0000-0000-0000-000000000001', 'System Administrator', 'admin@auragallery.com', '$2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS', 'admin'),
('b0000001-0000-0000-0000-000000000001', 'Vincent van Gogh', 'vincent@auragallery.com', '$2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS', 'artist'),
('b0000002-0000-0000-0000-000000000002', 'Pablo Picasso', 'pablo@auragallery.com', '$2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS', 'artist'),
('b0000003-0000-0000-0000-000000000003', 'Claude Monet', 'claude@auragallery.com', '$2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS', 'artist'),
('c0000001-0000-0000-0000-000000000001', 'Alice Smith', 'alice@example.com', '$2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS', 'customer'),
('c0000002-0000-0000-0000-000000000002', 'Bob Jones', 'bob@example.com', '$2a$10$7Z2vL3n3Jg453vK3bX969eN1Z0Z.w5sE3k8K3X9k8W7D8sS3kK6kS', 'customer')
ON CONFLICT (email) DO NOTHING;

-- 2. Insert Artist Profiles
INSERT INTO artist_profiles (user_id, bio, profile_image, cover_image, custom_order_price, ranking_points, average_rating) VALUES
('b0000001-0000-0000-0000-000000000001', 'Post-Impressionist painter who is among the most famous and influential figures in the history of Western art. His works are notable for their beauty, emotion, and color.', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&q=80', 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1200&q=80', 750.00, 150, 4.8),
('b0000002-0000-0000-0000-000000000002', 'Spanish painter, sculptor, printmaker, ceramicist, and theatre designer who spent most of his adult life in France. Co-creator of Cubism and pioneer of modern art.', 'https://images.unsplash.com/photo-1580136579312-94651dfd596d?w=400&q=80', 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&q=80', 1200.00, 200, 4.9),
('b0000003-0000-0000-0000-000000000003', 'French painter, a founder of French Impressionist painting and the most consistent and prolific practitioner of the movement''s philosophy of expressing one''s perceptions before nature.', 'https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=400&q=80', 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=80', 950.00, 100, 4.7)
ON CONFLICT (user_id) DO NOTHING;

-- 3. Insert Artworks (1-of-1 pieces)
INSERT INTO artworks (id, title, description, image_url, price, status, artist_id) VALUES
-- Vincent's artworks
('d0000001-0000-0000-0000-000000000001', 'Starry Night Over the Rhone', 'An oil painting depicting the night sky and gas lighting reflection over the Rhone river.', 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&q=80', 8500.00, 'available', 'b0000001-0000-0000-0000-000000000001'),
('d0000001-0000-0000-0000-000000000002', 'Sunflowers (Vintage)', 'A beautiful arrangement of yellow sunflowers in a vase, expressing pure light and vibrance.', 'https://images.unsplash.com/photo-1576016770956-debb63d900ee?w=800&q=80', 6000.00, 'sold', 'b0000001-0000-0000-0000-000000000001'),
('d0000001-0000-0000-0000-000000000003', 'Bedroom in Arles', 'Depicting the artist''s bedroom in the Yellow House, rendered with stark colors and flat surfaces.', 'https://images.unsplash.com/photo-1582201942988-13e60e4556ee?w=800&q=80', 7000.00, 'auction', 'b0000001-0000-0000-0000-000000000001'),

-- Pablo's artworks
('d0000002-0000-0000-0000-000000000001', 'The Weeping Woman', 'An iconic cubist representation of suffering, depicting a woman crying into a handkerchief.', 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80', 12500.00, 'available', 'b0000002-0000-0000-0000-000000000002'),
('d0000002-0000-0000-0000-000000000002', 'Le Rêve (The Dream)', 'A depiction of Picasso''s mistress Marie-Thérèse Walter sitting in a red armchair.', 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=800&q=80', 15000.00, 'sold', 'b0000002-0000-0000-0000-000000000002'),

-- Claude's artworks
('d0000003-0000-0000-0000-000000000001', 'Water Lilies and Japanese Bridge', 'A harmonious landscape showing a bridge over water lilies in Monet''s Giverny garden.', 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', 9500.00, 'available', 'b0000003-0000-0000-0000-000000000003'),
('d0000003-0000-0000-0000-000000000002', 'Impression, Sunrise', 'The painting that inspired the name of the Impressionist movement, depicting the port of Le Havre.', 'https://images.unsplash.com/photo-1518235506717-e1edb111a29b?w=800&q=80', 11000.00, 'available', 'b0000003-0000-0000-0000-000000000003')
ON CONFLICT (id) DO NOTHING;

-- 4. Insert Custom Orders
INSERT INTO custom_orders (id, customer_id, artist_id, description, price, status) VALUES
('e0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001', 'Requesting a portrait of my garden in autumn, reflecting warm orange tones.', 750.00, 'requested'),
('e0000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002', 'b0000002-0000-0000-0000-000000000002', 'A custom modern abstract cubism portrait of my family.', 1200.00, 'accepted')
ON CONFLICT (id) DO NOTHING;

-- 5. Insert Auctions (For bedroom in Arles)
INSERT INTO auctions (id, artwork_id, start_price, current_bid, highest_bidder_id, end_time, status) VALUES
('f0000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000003', 7000.00, 7500.00, 'c0000001-0000-0000-0000-000000000001', CURRENT_TIMESTAMP + INTERVAL '7 days', 'active')
ON CONFLICT (id) DO NOTHING;

-- 6. Insert Bids
INSERT INTO bids (id, auction_id, bidder_id, bid_amount) VALUES
('fa000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'c0000002-0000-0000-0000-000000000002', 7200.00),
('fa000001-0000-0000-0000-000000000002', 'f0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 7500.00)
ON CONFLICT (id) DO NOTHING;

-- 7. Insert Transactions (For sold artworks to complete 1-of-1 integrity check)
INSERT INTO transactions (id, artwork_id, buyer_id, seller_id, amount) VALUES
('10000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001', 6000.00),
('10000001-0000-0000-0000-000000000002', 'd0000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002', 'b0000002-0000-0000-0000-000000000002', 15000.00)
ON CONFLICT (id) DO NOTHING;

-- 8. Insert Ratings
INSERT INTO ratings (id, artwork_id, customer_id, rating_value, comment) VALUES
('90000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000001', 5, 'Magnificent texture and sunflower glow. Excellent transaction!'),
('90000001-0000-0000-0000-000000000002', 'd0000002-0000-0000-0000-000000000002', 'c0000002-0000-0000-0000-000000000002', 5, 'Breathtaking cubism masterpiece.')
ON CONFLICT (id) DO NOTHING;
