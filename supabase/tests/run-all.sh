#!/usr/bin/env bash
# =============================================================================
# Lance toutes les suites de tests SQL sur une base de TEST déjà migrée et vide.
#
#   npx supabase start && npx supabase db reset          # base locale (Docker)
#   TEST_DB_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres" supabase/tests/run-all.sh
#
# ⚠ Les suites créent des utilisateurs et des données fictives : ne JAMAIS les
#   lancer sur la base de production. Le script refuse les hôtes « supabase.co ».
# =============================================================================
set -u
DB="${TEST_DB_URL:-}"
[ -z "$DB" ] && { echo "Définissez TEST_DB_URL (base locale de test)."; exit 2; }
case "$DB" in *supabase.co*|*supabase.com*) echo "Refusé : cette URL ressemble à une base Supabase hébergée."; exit 2;; esac
cd "$(dirname "$0")"
fail=0
for f in rls_tests.sql espace_client_tests.sql audit_tests.sql assignment_tests.sql; do
  out=$(psql "$DB" -v ON_ERROR_STOP=0 -f "$f" 2>&1)
  pass=$(grep -c '^PASS' <<<"$out"); ko=$(grep -c '^FAIL' <<<"$out")
  printf '%-26s %3d PASS  %d FAIL\n' "$f" "$pass" "$ko"
  grep '^FAIL' <<<"$out"
  fail=$((fail + ko))
done
# Les fonctions d'aide des tests ne doivent pas fausser l'audit de sécurité
psql "$DB" -q -c "drop function if exists public.t(text, boolean), public.expect_error(text, text);" >/dev/null 2>&1
echo "--- audit de sécurité : nombre de lignes par rubrique (0 attendu aux rubriques 1, 2, 6, 7, 8, 11, 12, 13) ---"
psql "$DB" -f security_audit.sql 2>&1 | grep -E "^--- [0-9]+\.|^\([0-9]+ rows?\)" | paste -d' ' - - | sed -E 's/^--- ([0-9]+)\. (.*) \((attendu|[a-z]).*\) *\(([0-9]+) rows?\)$/rubrique \1 : \4 ligne(s)  \2/; s/^--- ([0-9]+)\. (.*)\(([0-9]+) rows?\)$/rubrique \1 : \3 ligne(s)  \2/' | cut -c1-120
[ "$fail" -eq 0 ] && echo "TOUS LES TESTS RÉUSSIS" || { echo "$fail ÉCHEC(S)"; exit 1; }
