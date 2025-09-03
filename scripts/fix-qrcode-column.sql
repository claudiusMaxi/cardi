-- Fix QR code column to handle base64 data URLs
ALTER TABLE business_cards 
ALTER COLUMN qr_code TYPE TEXT;