-- =============================================================================
-- Migration 005 : nouvelles valeurs d'énumérations
-- (isolées dans leur propre migration : une valeur ajoutée par ALTER TYPE
--  ne peut pas être utilisée dans la même transaction)
-- =============================================================================

-- Rôle dédié à la gestion financière (devis, factures, paiements, dépenses)
alter type public.app_role add value if not exists 'comptable' after 'assistant';
