-- ADDU GLOBAL - Initial Hostinger MySQL 8 Reference Seed Data
-- Note: On first boot against an empty MySQL database, server.ts automatically runs ensureDatabaseSeeded()
-- to populate categories, 20 export produce items, blogs, gallery, hero banners, and site settings.
-- You may also execute this seed script manually after 001_hostinger_mysql_schema.sql if pre-populating via phpMyAdmin.

INSERT IGNORE INTO `categories` (`name`, `slug`, `type`, `description`, `sort_order`, `is_active`, `seo_title`, `seo_description`) VALUES
('Citrus Fruits', 'citrus-fruits', 'fruit', 'Naturally bright Indian oranges, lemons, and sweet limes packed for regional and international wholesale.', 1, 1, 'Indian Citrus Fruits Export | Addu Global', 'Fresh Indian citrus fruits including Nagpur oranges, Kagzi lemons, and sweet lime supplied for B2B export from India.'),
('Tropical Fruits', 'tropical-fruits', 'fruit', 'Signature Indian tropical fruits including Alphonso and Kesar mangoes, Cavendish bananas, papayas, and pineapples.', 2, 1, 'Tropical Fruits Exporter India | Addu Global', 'Wholesale tropical fruits sourced across Indian growing belts for air and sea export to UAE, GCC, and Asia.'),
('Seasonal Fruits', 'seasonal-fruits', 'fruit', 'Peak-harvest Indian apples, watermelons, and guavas selected during optimal orchard windows.', 3, 1, 'Seasonal Indian Fruits Export | Addu Global', 'Peak-season Indian apples, watermelons, and guavas graded and packed for wholesale importers.'),
('Pomegranates', 'pomegranates', 'fruit', 'Deep ruby-red Bhagwa and Arakta pomegranates known for rich aril color and transit resilience.', 4, 1, 'Indian Bhagwa Pomegranate Exporter | Addu Global', 'Export-grade Indian Bhagwa pomegranates packed in ventilated cartons for Dubai, GCC, and Europe.'),
('Grapes', 'grapes', 'fruit', 'Crisp green seedless and black table grapes grown in Maharashtra vineyards and packed in cold-chain punnets.', 5, 1, 'Indian Table Grapes Export | Addu Global', 'Fresh Indian green and black seedless grapes packed in 5 kg export cartons and punnets.'),
('Fresh Vegetables', 'fresh-vegetables', 'vegetable', 'Everyday wholesale staples including tomatoes, okra, green peas, and cucumbers sourced directly from Indian farms.', 1, 1, 'Fresh Indian Vegetables Exporter | Addu Global', 'Direct farm-sourced fresh Indian vegetables graded and packed for Dubai, UAE, and international wholesale markets.'),
('Root Vegetables', 'root-vegetables', 'vegetable', 'Export-grade red onions, table potatoes, ginger, garlic, and carrots cured and graded for sea and air freight.', 2, 1, 'Indian Root Vegetables Export | Addu Global', 'Bulk Indian red onions, potatoes, ginger, garlic, and carrots packed in mesh bags and cartons.'),
('Green Vegetables', 'green-vegetables', 'vegetable', 'Vibrant green chillies, okra, green peas, cabbage, and drumsticks air-freighted for peak freshness.', 3, 1, 'Fresh Green Vegetables from India | Addu Global', 'Crisp Indian green chillies, okra, drumsticks, and leafy brassicas packed for air cargo delivery.');

INSERT IGNORE INTO `site_settings` (`section_key`, `data`) VALUES
('contact', JSON_OBJECT(
  'companyName', 'ADDU GLOBAL',
  'tagline', 'Freshness Beyond Borders.',
  'supportingTagline', 'Connecting India''s Finest Harvests to Global Markets.',
  'locationTitle', 'Risali, Chhattisgarh, India',
  'addressLine', 'Risali Sector, Bhilai-Durg Export Coordination Desk, Chhattisgarh 490006, India',
  'phone', '+91 97558 48187',
  'whatsappNumber', '919755848187',
  'email', 'exports@adduglobal.com',
  'businessHours', 'Mon - Sat · 09:00 AM - 07:00 PM IST'
));
