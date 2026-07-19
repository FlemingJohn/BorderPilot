DELETE FROM corridor_rule WHERE origin_country = 'Cote d''Ivoire' AND destination_country = 'Nigeria';

INSERT INTO corridor_rule
  (origin_country, destination_country, hs_chapter, product_category, document_name, issuing_body, phase, is_mandatory, step_order, notes)
VALUES
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Exporter Registration (Tax ID)', 'Guichet Unique du Commerce Exterieur (GUCE-CI)', 'Origin', true, 10, 'One time registration that gives the exporter a trade identity number.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Commercial Invoice', 'Exporter', 'Origin', true, 20, 'States the value, buyer, seller and terms of sale.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Packing List', 'Exporter', 'Origin', true, 30, 'Lists the contents, weight and packaging of every carton.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'ECOWAS Certificate of Origin (ETLS)', 'Ivorian Chamber of Commerce', 'Origin', true, 40, 'Unlocks duty free treatment under the ECOWAS Trade Liberalisation Scheme.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'AfCFTA Certificate of Origin', 'Ministry of Trade (Competent Authority)', 'Origin', true, 50, 'Proves the goods qualify as originating under AfCFTA rules of origin.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Export Customs Declaration (SAD)', 'Ivorian Customs', 'Origin', true, 60, 'The Single Administrative Document lodged to clear goods for export.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Insurance Certificate (ECOWAS Brown Card)', 'Licensed Insurer', 'Origin', true, 70, 'Regional motor insurance that is valid across ECOWAS borders.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Road Waybill (CMR)', 'Carrier', 'Origin', true, 80, 'The transport contract between the exporter and the trucking company.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'ISRT Transit Document', 'ECOWAS Transit Customs', 'Transit', true, 90, 'Inter State Road Transit paper that lets the truck cross Ghana, Togo and Benin without paying duty at each border.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Combined Certificate of Value and Origin (CCVO)', 'Exporter', 'Transit', true, 100, 'Required by Nigerian import rules to confirm value and origin together.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Form M', 'Authorized Dealer Bank (CBN)', 'Destination', true, 110, 'Mandatory import declaration opened through a Nigerian bank before shipment.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Pre-Arrival Assessment Report (PAAR)', 'Nigeria Customs Service', 'Destination', true, 120, 'Customs risk assessment issued against the Form M before arrival.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Import Duty and Levies Payment', 'Nigeria Customs Service', 'Destination', true, 130, 'Payment of applicable duty, VAT and levies to release the goods.'),
  ('Cote d''Ivoire', 'Nigeria', '*', 'All products', 'Customs Release and Exit', 'Nigeria Customs Service', 'Destination', true, 140, 'Final gate pass that lets the goods leave the border station.'),
  ('Cote d''Ivoire', 'Nigeria', '18', 'Cocoa and cocoa products', 'Phytosanitary Certificate', 'Ministry of Agriculture (Plant Protection)', 'Origin', true, 35, 'Confirms the plant product is free of pests and disease.'),
  ('Cote d''Ivoire', 'Nigeria', '18', 'Cocoa and cocoa products', 'NAFDAC Import Permit', 'NAFDAC', 'Destination', true, 115, 'Required for food items entering Nigeria.'),
  ('Cote d''Ivoire', 'Nigeria', '09', 'Coffee, tea and spices', 'Phytosanitary Certificate', 'Ministry of Agriculture (Plant Protection)', 'Origin', true, 35, 'Confirms the plant product is free of pests and disease.'),
  ('Cote d''Ivoire', 'Nigeria', '09', 'Coffee, tea and spices', 'NAFDAC Import Permit', 'NAFDAC', 'Destination', true, 115, 'Required for food and beverage items entering Nigeria.'),
  ('Cote d''Ivoire', 'Nigeria', '33', 'Cosmetics and perfumery', 'NAFDAC Registration', 'NAFDAC', 'Destination', true, 115, 'Cosmetics must be registered with NAFDAC before import.'),
  ('Cote d''Ivoire', 'Nigeria', '33', 'Cosmetics and perfumery', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for regulated goods.'),
  ('Cote d''Ivoire', 'Nigeria', '34', 'Soap and cleaning products', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for regulated goods.'),
  ('Cote d''Ivoire', 'Nigeria', '52', 'Cotton and textiles', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for regulated goods.'),
  ('Cote d''Ivoire', 'Nigeria', '85', 'Electrical machinery and electronics', 'SONCAP Certificate', 'Standards Organisation of Nigeria', 'Destination', true, 116, 'Product conformity certificate for electrical and electronic goods.');
