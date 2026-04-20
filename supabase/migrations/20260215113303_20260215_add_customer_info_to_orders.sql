/*
  # Add Customer Information to Orders Table

  1. New Columns
    - `full_name` (text) - Customer's full name
    - `phone` (text) - Customer's phone number  
    - `address` (text) - Customer's delivery address

  2. Description
    This migration adds required customer information fields to the orders table
    to support the checkout process with cash on delivery payment option.
    All fields are stored as text with default empty strings.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'full_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN full_name text DEFAULT '';
  END IF;
END $$;
