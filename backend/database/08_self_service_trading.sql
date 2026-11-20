-- Allow existing accounts to buy immediately and publish listings with a UPI ID.
BEGIN;

CREATE OR REPLACE FUNCTION fn_reason_message(p_code text)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE p_code
    WHEN 'listing_not_found'   THEN 'listing not found'
    WHEN 'listing_unavailable' THEN 'this listing is no longer available'
    WHEN 'own_listing'         THEN 'you cannot buy your own listing'
    WHEN 'different_hostel'    THEN 'this listing is only open to residents of the seller''s hostel'
    WHEN 'block_restricted'    THEN 'this listing is restricted to residents of one block'
    WHEN 'year_restricted'     THEN 'this listing is restricted to students of one year'
    WHEN 'outside_time_window' THEN 'this listing can only be bought during the seller''s available hours'
    ELSE p_code
  END;
$$;

CREATE OR REPLACE FUNCTION trg_listings_validate()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  v_seller users%ROWTYPE;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT * INTO v_seller FROM users WHERE user_id = NEW.seller_id;
    IF FOUND AND v_seller.upi_id IS NULL THEN
      PERFORM fn_raise(403, 'upi_required', 'add a UPI ID to your profile before selling');
    END IF;
  END IF;

  IF NEW.allowed_block_id IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.allowed_block_id IS DISTINCT FROM OLD.allowed_block_id)
     AND (SELECT hostel_id FROM blocks WHERE block_id = NEW.allowed_block_id) <> fn_user_hostel(NEW.seller_id) THEN
    PERFORM fn_raise(422, 'invalid_block', 'the allowed block must be in your own hostel');
  END IF;

  IF NEW.status = 'removed' THEN
    NEW.removed_at := COALESCE(NEW.removed_at, now());
  ELSE
    NEW.removed_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION fn_buy_block_reason(p_listing_id bigint, p_buyer_id bigint, p_at timestamptz DEFAULT now())
RETURNS text LANGUAGE plpgsql STABLE AS $$
DECLARE
  l listings%ROWTYPE;
  b users%ROWTYPE;
BEGIN
  SELECT * INTO l FROM listings WHERE listing_id = p_listing_id;
  IF NOT FOUND THEN RETURN 'listing_not_found'; END IF;
  SELECT * INTO b FROM users WHERE user_id = p_buyer_id;

  IF l.status <> 'active'            THEN RETURN 'listing_unavailable'; END IF;
  IF l.seller_id = p_buyer_id        THEN RETURN 'own_listing'; END IF;
  IF fn_user_hostel(l.seller_id) <> fn_user_hostel(p_buyer_id) THEN RETURN 'different_hostel'; END IF;
  IF l.allowed_block_id IS NOT NULL AND l.allowed_block_id <> b.block_id THEN RETURN 'block_restricted'; END IF;
  IF l.allowed_year IS NOT NULL AND l.allowed_year <> b.year_of_study  THEN RETURN 'year_restricted'; END IF;
  IF l.available_from IS NOT NULL
     AND NOT fn_time_in_window((p_at AT TIME ZONE 'Asia/Kolkata')::time, l.available_from, l.available_until) THEN
    RETURN 'outside_time_window';
  END IF;
  RETURN NULL;
END;
$$;

COMMIT;
