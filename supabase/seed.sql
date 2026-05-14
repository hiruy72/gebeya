-- Gebeya seed data (local / fresh DB). Password for all seeded emails: Password123!
-- Requires schema.sql applied. Uses auth schema inserts compatible with Supabase Postgres.

begin;

-- ─── Auth users + identities ─────────────────────────────────────────
insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  is_sso_user
) values
  ('d1111111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','admin@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('d2222222-2222-4222-8222-222222222221','00000000-0000-0000-0000-000000000000','authenticated','authenticated','tejhouse@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('d2222222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','shegerkitfo@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('d3333333-3333-4333-8333-333333333331','00000000-0000-0000-0000-000000000000','authenticated','authenticated','harmonyhotel@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('d4444444-4444-4444-8444-444444444441','00000000-0000-0000-0000-000000000000','authenticated','authenticated','boleboutique@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('d5555555-5555-4555-8555-555555555551','00000000-0000-0000-0000-000000000000','authenticated','authenticated','addisplumbing@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('e1111111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','pendingcafe@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('e2222222-2222-4222-8222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','pendingtailor@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('e3333333-3333-4333-8333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','pendingbakery@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false),
  ('f1111111-1111-4111-8111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','buyer@gebeya.app', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', false)
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  u.id,
  u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email),
  'email',
  now(),
  now(),
  now()
from auth.users u
where u.email like '%@gebeya.app'
  and not exists (
    select 1 from auth.identities i
    where i.user_id = u.id and i.provider = 'email'
  );

-- If identities unique on (provider, provider_id) we need on conflict - varies by version; skip if fails

-- ─── Profiles ──────────────────────────────────────────────────────
insert into public.profiles (
  id, username, display_name, bio, business_category, phone, whatsapp, email,
  location_data, avatar_url, header_url, is_seller, is_admin,
  verification_status, followers_count, following_count, posts_count
) values
  ('d1111111-1111-4111-8111-111111111111','gebeya_admin','Gebeya Admin','Platform operations','other','+251911000001','251911000001','admin@gebeya.app',
   '{"city":"Addis Ababa","area":"Bole","address":"Africa Ave"}'::jsonb, null, null, false, true,
   'unverified',0,0,0),
  ('d2222222-2222-4222-8222-222222222221','tej_house','Tej House Restaurant','Traditional honey wine & dishes','restaurant','+251911100001','251911100001','tejhouse@gebeya.app',
   '{"city":"Addis Ababa","area":"Piazza","lat":9.032,"lng":38.746}'::jsonb, null, null, true, false,
   'verified',0,0,0),
  ('d2222222-2222-4222-8222-222222222222','sheger_kitfo','Sheger Kitfo','Award-winning kitfo & tibs','restaurant','+251911100002','251911100002','shegerkitfo@gebeya.app',
   '{"city":"Addis Ababa","area":"Kazanchis","address":"Rwanda St"}'::jsonb, null, null, true, false,
   'verified',0,0,0),
  ('d3333333-3333-4333-8333-333333333331','harmony_hotel','Harmony Hotel Addis','Boutique rooms near Bole airport','hotel','+251911200001','251911200001','harmonyhotel@gebeya.app',
   '{"city":"Addis Ababa","area":"Bole","address":"Airport Rd"}'::jsonb, null, null, true, false,
   'verified',0,0,0),
  ('d4444444-4444-4444-8444-444444444441','bole_boutique','Bole Boutique','Curated fashion & accessories','retail','+251911300001','251911300001','boleboutique@gebeya.app',
   '{"city":"Addis Ababa","area":"Bole","address":"Cameroon St"}'::jsonb, null, null, true, false,
   'verified',0,0,0),
  ('d5555555-5555-4555-8555-555555555551','addis_plumbing','Addis Plumbing Pro','24/7 plumbing & water tanks','service','+251911400001','251911400001','addisplumbing@gebeya.app',
   '{"city":"Addis Ababa","area":"CMC","address":"Summit area"}'::jsonb, null, null, true, false,
   'verified',0,0,0),
  ('e1111111-1111-4111-8111-111111111111','pending_cafe','Cafe Lemlem','Coffee & pastries — verification pending','restaurant','+251911500001','251911500001','pendingcafe@gebeya.app',
   '{"city":"Addis Ababa","area":"4 Kilo"}'::jsonb, null, null, true, false,
   'pending',0,0,0),
  ('e2222222-2222-4222-8222-222222222222','pending_tailor','Stitch & Sew','Custom suits — verification pending','service','+251911500002','251911500002','pendingtailor@gebeya.app',
   '{"city":"Addis Ababa","area":"Megenagna"}'::jsonb, null, null, true, false,
   'pending',0,0,0),
  ('e3333333-3333-4333-8333-333333333333','pending_bakery','Aster Bakery','Fresh injera & bread — pending','retail','+251911500003','251911500003','pendingbakery@gebeya.app',
   '{"city":"Addis Ababa","area":"Saris"}'::jsonb, null, null, true, false,
   'pending',0,0,0),
  ('f1111111-1111-4111-8111-111111111111','local_buyer','Hanna Mulugeta','Loves discovering local businesses','other','+251922000001','251922000001','buyer@gebeya.app',
   '{"city":"Addis Ababa","area":"Gerji"}'::jsonb, null, null, false, false,
   'unverified',0,0,0)
on conflict (id) do update set
  display_name = excluded.display_name,
  bio = excluded.bio,
  is_admin = excluded.is_admin,
  is_seller = excluded.is_seller,
  verification_status = excluded.verification_status;

-- Reset counts before follows/posts (idempotent re-seed helper)
update public.profiles set followers_count = 0, following_count = 0, posts_count = 0 where id in (
  select id from public.profiles where email like '%@gebeya.app'
);

-- ─── Verification requests (pending for unverified sellers) ─────────
insert into public.verification_requests (
  id, seller_id, business_name, business_category, business_registration_number,
  owner_full_name, owner_id_type, owner_id_number,
  business_license_url, owner_id_front_url, owner_id_back_url, selfie_with_id_url,
  address, city, status, submitted_at
) values
  ('b1111111-1111-4111-8111-111111111111','e1111111-1111-4111-8111-111111111111','Cafe Lemlem','restaurant','TR-1001',
   'Lemlem Assefa','national_id','1234567890',
   null,null,null,null,
   '4 Kilo, near university','Addis Ababa','pending', now() - interval '2 days'),
  ('b2222222-2222-4222-8222-222222222222','e2222222-2222-4222-8222-222222222222','Stitch & Sew Tailoring','service','TR-2002',
   'Yonas Tadesse','passport','ET9876543',
   null,null,null,null,
   'Megenagna, Ring road','Addis Ababa','pending', now() - interval '1 day'),
  ('b3333333-3333-4333-8333-333333333333','e3333333-3333-4333-8333-333333333333','Aster Bakery','retail','TR-3003',
   'Aster Bekele','national_id','9988776655',
   null,null,null,null,
   'Saris, commercial block','Addis Ababa','pending', now() - interval '5 hours')
on conflict (id) do nothing;

-- ─── Posts (20) ─────────────────────────────────────────────────────
insert into public.posts (id, seller_id, title, price, currency, description, category, tags, media, metadata, is_available, view_count, saves_count, created_at) values
  ('c0101010-1010-4010-8010-101010101010','d2222222-2222-4222-8222-222222222221','Tej Flight — Honey Wine Sampler',450.00,'ETB','Three varieties of tej with kolo.','restaurant', array['tej','drinks'], '[{"url":"https://images.unsplash.com/photo-1514362545857-3bc16c4d7d1b?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":2,"serves":2,"dietary":["vegetarian"]}'::jsonb, true, 120, 4, now() - interval '20 days'),
  ('c0101010-1010-4010-8010-101010101011','d2222222-2222-4222-8222-222222222221','Doro Wat Family Platter',890.00,'ETB','Slow-cooked chicken stew with injera.','restaurant', array['doro','stew'], '[{"url":"https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":4,"serves":4,"dietary":[]}'::jsonb, true, 210, 9, now() - interval '18 days'),
  ('c0101010-1010-4010-8010-101010101012','d2222222-2222-4222-8222-222222222222','Kitfo Special (Mitmita)',650.00,'ETB','Prime beef kitfo with ayib & gomen.','restaurant', array['kitfo'], '[{"url":"https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":5,"serves":2,"dietary":[]}'::jsonb, true, 340, 12, now() - interval '17 days'),
  ('c0101010-1010-4010-8010-101010101013','d2222222-2222-4222-8222-222222222222','Vegan Beyaynetu',420.00,'ETB','Colorful vegan combo on injera.','restaurant', array['vegan'], '[{"url":"https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":2,"serves":2,"dietary":["vegan"]}'::jsonb, true, 150, 6, now() - interval '16 days'),
  ('c0101010-1010-4010-8010-101010101014','d3333333-3333-4333-8333-333333333331','Deluxe King — Airport View',3500.00,'ETB','King room, breakfast included.','hotel', array['room'], '[{"url":"https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"roomType":"King","checkIn":"14:00","checkOut":"12:00","amenities":["WiFi","Breakfast","Airport shuttle"]}'::jsonb, true, 89, 3, now() - interval '15 days'),
  ('c0101010-1010-4010-8010-101010101015','d3333333-3333-4333-8333-333333333331','Executive Twin',2800.00,'ETB','Twin beds, workspace, minibar.','hotel', array['twin'], '[{"url":"https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"roomType":"Twin","checkIn":"14:00","checkOut":"11:00","amenities":["WiFi","Gym"]}'::jsonb, true, 64, 2, now() - interval '14 days'),
  ('c0101010-1010-4010-8010-101010101016','d4444444-4444-4444-8444-444444444441','Handwoven Shawl — Teff Gold',1200.00,'ETB','Limited run shawl, soft blend.','retail', array['fashion'], '[{"url":"https://images.unsplash.com/photo-1523381210438-271e8be1f52b?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"sku":"BB-SH-01","stockStatus":"in_stock","sizes":["One size"],"colors":["Gold","Ivory"]}'::jsonb, true, 200, 7, now() - interval '13 days'),
  ('c0101010-1010-4010-8010-101010101017','d4444444-4444-4444-8444-444444444441','Leather Crossbody — Bole',1850.00,'ETB','Full grain leather, adjustable strap.','retail', array['bag'], '[{"url":"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"sku":"BB-BG-02","stockStatus":"low_stock","sizes":["M"],"colors":["Tan","Black"]}'::jsonb, true, 95, 5, now() - interval '12 days'),
  ('c0101010-1010-4010-8010-101010101018','d5555555-5555-4555-8555-555555555551','Emergency Pipe Repair',2500.00,'ETB','Call-out within 60 minutes inside Ring.','service', array['plumbing'], '[{"url":"https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"durationHours":2,"serviceArea":"Addis Ababa","availabilityDays":["Mon","Tue","Wed","Thu","Fri","Sat"]}'::jsonb, true, 310, 11, now() - interval '11 days'),
  ('c0101010-1010-4010-8010-101010101019','d5555555-5555-4555-8555-555555555551','Water Tank Installation (5000L)',18500.00,'ETB','Supply + install + first fill test.','service', array['install'], '[{"url":"https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"durationHours":8,"serviceArea":"Addis & outskirts","availabilityDays":["Sat","Sun"]}'::jsonb, true, 140, 4, now() - interval '10 days'),
  ('c0101010-1010-4010-8010-10101010101a','d2222222-2222-4222-8222-222222222221','Tibs Be Awaze',520.00,'ETB','Beef tibs with awaze sauce.','restaurant', array['tibs'], '[{"url":"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":3,"serves":2,"dietary":[]}'::jsonb, true, 175, 5, now() - interval '9 days'),
  ('c0101010-1010-4010-8010-10101010101b','d3333333-3333-4333-8333-333333333331','Airport Pickup + 1 Night',4200.00,'ETB','Bundle: pickup + deluxe night.','hotel', array['bundle'], '[{"url":"https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"roomType":"Bundle","checkIn":"flex","checkOut":"12:00","amenities":["WiFi","Shuttle"]}'::jsonb, true, 72, 2, now() - interval '8 days'),
  ('c0101010-1010-4010-8010-10101010101c','d4444444-4444-4444-8444-444444444441','Running Shoes — Atlas Pro',3200.00,'ETB','Lightweight trainers, sizes 40-45.','retail', array['shoes'], '[{"url":"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"sku":"BB-RN-03","stockStatus":"in_stock","sizes":["40","41","42","43"],"colors":["Black","White"]}'::jsonb, true, 410, 15, now() - interval '7 days'),
  ('c0101010-1010-4010-8010-10101010101d','d5555555-5555-4555-8555-555555555551','Solar Water Heater Service',1500.00,'ETB','Inspection + descale + element test.','service', array['solar'], '[{"url":"https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"durationHours":3,"serviceArea":"Addis","availabilityDays":["Mon","Wed","Fri"]}'::jsonb, true, 98, 3, now() - interval '6 days'),
  ('c0101010-1010-4010-8010-10101010101e','d2222222-2222-4222-8222-222222222222','Fish Dulet (Weekend)',380.00,'ETB','Weekend special — call ahead.','restaurant', array['fish'], '[{"url":"https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":3,"serves":1,"dietary":[]}'::jsonb, true, 260, 8, now() - interval '5 days'),
  ('c0101010-1010-4010-8010-10101010101f','d2222222-2222-4222-8222-222222222221','Honey Wine Gift Set',2100.00,'ETB','Three 750ml bottles in gift box.','restaurant', array['gift'], '[{"url":"https://images.unsplash.com/photo-1514362545857-3bc16c4d7d1b?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"cuisine":"Ethiopian","spicyLevel":1,"serves":6,"dietary":["vegetarian"]}'::jsonb, true, 132, 6, now() - interval '4 days'),
  ('c0101010-1010-4010-8010-101010101020','d3333333-3333-4333-8333-333333333331','Spa Package — 90 Minutes',1800.00,'ETB','Massage + steam + ginger tea.','hotel', array['spa'], '[{"url":"https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"roomType":"Spa","checkIn":"by appt","checkOut":"by appt","amenities":["Spa","Tea"]}'::jsonb, true, 201, 9, now() - interval '3 days'),
  ('c0101010-1010-4010-8010-101010101021','d4444444-4444-4444-8444-444444444441','Linen Shirt — Highland',950.00,'ETB','Breathable linen, tailored fit.','retail', array['shirt'], '[{"url":"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"sku":"BB-LS-04","stockStatus":"in_stock","sizes":["S","M","L","XL"],"colors":["White","Sky"]}'::jsonb, true, 88, 4, now() - interval '2 days'),
  ('c0101010-1010-4010-8010-101010101022','d5555555-5555-4555-8555-555555555551','Borehole Pump Check',3200.00,'ETB','Pressure test + electrical safety.','service', array['pump'], '[{"url":"https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"durationHours":4,"serviceArea":"Oromia & Addis","availabilityDays":["Tue","Thu"]}'::jsonb, true, 55, 2, now() - interval '1 days'),
  ('c0101010-1010-4010-8010-101010101023','d2222222-2222-4222-8222-222222222222','Coffee Ceremony Kit',1500.00,'ETB','Jebena, cups, incense bundle.','retail', array['coffee'], '[{"url":"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800","width":800,"height":600,"order":0}]'::jsonb, '{"sku":"SK-KIT-01","stockStatus":"in_stock","sizes":["One size"],"colors":["Clay","Black"]}'::jsonb, true, 300, 10, now() - interval '12 hours')
on conflict (id) do nothing;

-- ─── Follows (10) ───────────────────────────────────────────────────
insert into public.follows (follower_id, following_id, created_at) values
  ('f1111111-1111-4111-8111-111111111111','d2222222-2222-4222-8222-222222222221', now() - interval '9 days'),
  ('f1111111-1111-4111-8111-111111111111','d2222222-2222-4222-8222-222222222222', now() - interval '8 days'),
  ('f1111111-1111-4111-8111-111111111111','d3333333-3333-4333-8333-333333333331', now() - interval '7 days'),
  ('f1111111-1111-4111-8111-111111111111','d4444444-4444-4444-8444-444444444441', now() - interval '6 days'),
  ('f1111111-1111-4111-8111-111111111111','d5555555-5555-4555-8555-555555555551', now() - interval '5 days'),
  ('d2222222-2222-4222-8222-222222222221','d4444444-4444-4444-8444-444444444441', now() - interval '4 days'),
  ('d2222222-2222-4222-8222-222222222222','d3333333-3333-4333-8333-333333333331', now() - interval '3 days'),
  ('d3333333-3333-4333-8333-333333333331','d2222222-2222-4222-8222-222222222221', now() - interval '2 days'),
  ('d4444444-4444-4444-8444-444444444441','d2222222-2222-4222-8222-222222222222', now() - interval '1 days'),
  ('d5555555-5555-4555-8555-555555555551','d3333333-3333-4333-8333-333333333331', now() - interval '20 hours')
on conflict (follower_id, following_id) do nothing;

-- Recalculate counts (triggers already ran on insert; if re-seeding empty DB OK)
-- If conflict skipped, counts may be off — run refresh:
update public.profiles p set
  followers_count = coalesce((select count(*)::int from public.follows f where f.following_id = p.id),0),
  following_count = coalesce((select count(*)::int from public.follows f where f.follower_id = p.id),0),
  posts_count = coalesce((select count(*)::int from public.posts po where po.seller_id = p.id),0)
where p.email like '%@gebeya.app';

-- ─── Sample notifications (direct insert for demo) ──────────────────
insert into public.notifications (recipient_id, sender_id, type, post_id, message, is_read, created_at) values
  ('d2222222-2222-4222-8222-222222222221','f1111111-1111-4111-8111-111111111111','new_follower',null,'Someone started following you', false, now() - interval '2 hours'),
  ('d3333333-3333-4333-8333-333333333331',null,'verification_approved',null,'Congratulations! Your business has been verified on Gebeya.', true, now() - interval '30 days'),
  ('d4444444-4444-4444-8444-444444444441','f1111111-1111-4111-8111-111111111111','post_saved','c0101010-1010-4010-8010-101010101016','Hanna Mulugeta saved your post', false, now() - interval '1 days');

commit;
