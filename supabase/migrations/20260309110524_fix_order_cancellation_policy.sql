/*
  # Fix Order Cancellation - Add UPDATE Policy

  ## Changes
  This migration adds the missing UPDATE policy for the orders table to allow users
  to update their own orders (specifically for order cancellation).

  ## Security
  - Users can only update their own orders
  - UPDATE policy checks that auth.uid() matches the order's user_id
  - Both USING and WITH CHECK clauses ensure proper ownership validation
*/

-- Add UPDATE policy for orders table
CREATE POLICY "Users can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
