/*
  # E-Commerce Database Schema

  ## Overview
  This migration creates the complete database schema for a clothing e-commerce platform
  with support for products, shopping carts, and orders.

  ## New Tables
  
  ### products
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name
  - `description` (text) - Product description
  - `price` (integer) - Price in rupees
  - `category` (text) - Product category (shirt, pants, dress, etc.)
  - `gender` (text) - Target gender (men, women, unisex)
  - `image_url` (text) - Product image URL
  - `sizes` (text[]) - Available sizes array
  - `stock` (integer) - Available stock quantity
  - `created_at` (timestamptz) - Creation timestamp

  ### cart_items
  - `id` (uuid, primary key) - Unique cart item identifier
  - `user_id` (uuid, foreign key) - Reference to auth.users
  - `product_id` (uuid, foreign key) - Reference to products
  - `quantity` (integer) - Item quantity
  - `size` (text) - Selected size
  - `created_at` (timestamptz) - Creation timestamp

  ### orders
  - `id` (uuid, primary key) - Unique order identifier
  - `user_id` (uuid, foreign key) - Reference to auth.users
  - `items` (jsonb) - Order items with details
  - `total_amount` (integer) - Total order amount in rupees
  - `payment_method` (text) - Payment method (UPI, COD)
  - `status` (text) - Order status (pending, confirmed, shipped, delivered)
  - `phone` (text) - Delivery phone number
  - `address` (text) - Delivery address
  - `created_at` (timestamptz) - Order timestamp

  ## Security
  - Enable RLS on all tables
  - Users can only access their own cart items and orders
  - Products are publicly readable
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  price integer NOT NULL,
  category text NOT NULL,
  gender text NOT NULL,
  image_url text NOT NULL,
  sizes text[] DEFAULT ARRAY['S', 'M', 'L', 'XL'],
  stock integer DEFAULT 100,
  created_at timestamptz DEFAULT now()
);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1,
  size text NOT NULL DEFAULT 'M',
  created_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  items jsonb NOT NULL,
  total_amount integer NOT NULL,
  payment_method text NOT NULL,
  status text DEFAULT 'pending',
  phone text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Products policies (public read access)
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  TO public
  USING (true);

-- Cart items policies (users can only access their own cart)
CREATE POLICY "Users can view own cart items"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Orders policies (users can only access their own orders)
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Insert sample products
INSERT INTO products (name, description, price, category, gender, image_url, sizes) VALUES
-- Men's clothing
('Vintage Denim Jacket', 'Classic blue denim jacket with vintage wash', 599, 'jacket', 'men', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Cotton Casual Shirt', 'Comfortable cotton shirt perfect for everyday wear', 399, 'shirt', 'men', 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Slim Fit Chinos', 'Modern slim fit chino pants in neutral beige', 499, 'pants', 'men', 'https://images.pexels.com/photos/1336873/pexels-photo-1336873.jpeg', ARRAY['28', '30', '32', '34', '36']),
('Striped Polo Shirt', 'Classic striped polo with collar', 349, 'shirt', 'men', 'https://images.pexels.com/photos/2897883/pexels-photo-2897883.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Black Leather Jacket', 'Premium quality leather jacket', 599, 'jacket', 'men', 'https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('White Dress Shirt', 'Crisp white formal shirt', 449, 'shirt', 'men', 'https://images.pexels.com/photos/1337477/pexels-photo-1337477.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Grey Hoodie', 'Comfortable grey hoodie sweatshirt', 399, 'hoodie', 'men', 'https://images.pexels.com/photos/8148577/pexels-photo-8148577.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Dark Blue Jeans', 'Classic dark wash denim jeans', 499, 'pants', 'men', 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg', ARRAY['28', '30', '32', '34', '36']),
('Plaid Flannel Shirt', 'Cozy plaid flannel shirt', 379, 'shirt', 'men', 'https://images.pexels.com/photos/2850287/pexels-photo-2850287.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Khaki Cargo Pants', 'Practical cargo pants with multiple pockets', 449, 'pants', 'men', 'https://images.pexels.com/photos/1631181/pexels-photo-1631181.jpeg', ARRAY['28', '30', '32', '34', '36']),
('Navy Bomber Jacket', 'Stylish navy blue bomber jacket', 549, 'jacket', 'men', 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg', ARRAY['S', 'M', 'L', 'XL']),
('Graphic T-Shirt', 'Trendy graphic print t-shirt', 299, 'tshirt', 'men', 'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg', ARRAY['S', 'M', 'L', 'XL']),

-- Women's clothing
('Floral Summer Dress', 'Beautiful floral print summer dress', 549, 'dress', 'women', 'https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Vintage Denim Skirt', 'Classic A-line denim skirt', 399, 'skirt', 'women', 'https://images.pexels.com/photos/1631730/pexels-photo-1631730.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Elegant Blouse', 'Sophisticated silk blend blouse', 449, 'top', 'women', 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('High Waist Jeans', 'Trendy high waist denim jeans', 499, 'pants', 'women', 'https://images.pexels.com/photos/1346187/pexels-photo-1346187.jpeg', ARRAY['24', '26', '28', '30', '32']),
('Knit Sweater', 'Cozy oversized knit sweater', 429, 'sweater', 'women', 'https://images.pexels.com/photos/1381556/pexels-photo-1381556.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Maxi Dress', 'Elegant flowing maxi dress', 579, 'dress', 'women', 'https://images.pexels.com/photos/1055691/pexels-photo-1055691.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Leather Jacket', 'Chic black leather jacket', 599, 'jacket', 'women', 'https://images.pexels.com/photos/1446076/pexels-photo-1446076.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Striped Top', 'Classic striped casual top', 329, 'top', 'women', 'https://images.pexels.com/photos/1240892/pexels-photo-1240892.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Wide Leg Trousers', 'Modern wide leg trousers', 479, 'pants', 'women', 'https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg', ARRAY['24', '26', '28', '30', '32']),
('Wrap Dress', 'Flattering wrap style dress', 519, 'dress', 'women', 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Cardigan Sweater', 'Soft button-up cardigan', 389, 'sweater', 'women', 'https://images.pexels.com/photos/1078958/pexels-photo-1078958.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Pleated Midi Skirt', 'Elegant pleated midi skirt', 419, 'skirt', 'women', 'https://images.pexels.com/photos/1631649/pexels-photo-1631649.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Casual T-Shirt', 'Comfortable everyday t-shirt', 249, 'top', 'women', 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg', ARRAY['XS', 'S', 'M', 'L']),
('Bohemian Tunic', 'Flowy bohemian style tunic', 359, 'top', 'women', 'https://images.pexels.com/photos/1631659/pexels-photo-1631659.jpeg', ARRAY['XS', 'S', 'M', 'L']);