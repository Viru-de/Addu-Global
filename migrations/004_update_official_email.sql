-- ADDU GLOBAL - Update official company contact email in Hostinger MySQL site_settings
UPDATE `site_settings`
SET `data` = JSON_SET(`data`, '$.email', 'info@adduglobal.com'),
    `updated_at` = CURRENT_TIMESTAMP
WHERE `section_key` = 'contact';
