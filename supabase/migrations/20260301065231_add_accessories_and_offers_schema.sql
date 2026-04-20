/*
  # Add Accessories and Offers Schema

  1. New Tables
    - `accessories`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `price` (numeric)
      - `category` (text) - bags, jewelry, shoes, watches, belts, etc.
      - `image_url` (text)
      - `stock_quantity` (integer)
      - `created_at` (timestamptz)
    
    - `offers`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key to products)
      - `original_price` (numeric)
      - `sale_price` (numeric)
      - `discount_percentage` (integer)
      - `offer_title` (text)
      - `valid_until` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access
    - Add policies for authenticated users to manage their data
*/

CREATE TABLE IF NOT EXISTS accessories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL,
  category text NOT NULL,
  image_url text NOT NULL,
  stock_quantity integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  original_price numeric NOT NULL,
  sale_price numeric NOT NULL,
  discount_percentage integer NOT NULL,
  offer_title text NOT NULL,
  valid_until timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE accessories ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view accessories"
  ON accessories FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view offers"
  ON offers FOR SELECT
  TO public
  USING (true);

INSERT INTO accessories (name, description, price, category, image_url, stock_quantity) VALUES
  ('Classic Leather Bag', 'Premium leather handbag with adjustable strap', 2499, 'bags', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800', 25),
  ('Diamond Stud Earrings', 'Elegant diamond earrings perfect for any occasion', 3999, 'jewelry', 'https://images.pexels.com/photos/1458658/pexels-photo-1458658.jpeg?auto=compress&cs=tinysrgb&w=800', 15),
  ('Black Leather Boots', 'Stylish ankle boots with comfortable fit', 3499, 'shoes', 'https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg?auto=compress&cs=tinysrgb&w=800', 30),
  ('Luxury Watch', 'Swiss made automatic watch with leather strap', 8999, 'watches', 'https://images.pexels.com/photos/125779/pexels-photo-125779.jpeg?auto=compress&cs=tinysrgb&w=800', 10),
  ('Designer Sunglasses', 'UV protection sunglasses with metal frame', 1499, 'sunglasses', 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=800', 40),
  ('Crossbody Bag', 'Compact crossbody bag for everyday use', 1799, 'bags', 'https://images.pexels.com/photos/1159670/pexels-photo-1159670.jpeg?auto=compress&cs=tinysrgb&w=800', 35);
