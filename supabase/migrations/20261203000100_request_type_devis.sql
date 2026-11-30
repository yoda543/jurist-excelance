-- =============================================================================
-- Migration 008 : type de demande « devis »
-- (valeur d'énumération isolée dans sa propre migration)
-- =============================================================================
alter type public.request_type add value if not exists 'devis' after 'information';
