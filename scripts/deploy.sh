#!/usr/bin/env bash
# Publie Smart sur https://www.smart.scoremind.fr : teste, construit dist/, puis le copie dans
# /srv/brillant sur le serveur, où Caddy (projet analyse-solfege) le sert tel quel.
# « brillant » est l'ancien nom du projet : le dossier du serveur le garde, car le renommer obligerait
# à modifier le docker-compose d'analyse-solfege et à recréer son conteneur Caddy.
#   bash scripts/deploy.sh
# Prérequis : l'alias SSH « vps-solfege » dans ~/.ssh/config.
#
# Le dossier /srv/brillant est monté dans le conteneur Caddy : on remplace son contenu, jamais le
# dossier lui-même (le montage pointerait encore vers l'ancien). Les nouveaux fichiers sont posés
# d'abord, puis les anciens supprimés : une page déjà ouverte trouve encore ses fichiers.
set -euo pipefail
cd "$(dirname "$0")/.."

HOTE="${HOTE:-vps-solfege}"
SOURCE=dist
CIBLE=/srv/brillant
URL=https://www.smart.scoremind.fr

npm test
npm run build

tar -C "$SOURCE" -cf - . | ssh "$HOTE" "set -e
  rm -rf $CIBLE.nouveau && mkdir -p $CIBLE $CIBLE.nouveau
  tar -C $CIBLE.nouveau -xf -
  cp -a $CIBLE.nouveau/. $CIBLE/
  cd $CIBLE && find . -type f | while read -r f; do [ -e \"$CIBLE.nouveau/\$f\" ] || rm -f \"\$f\"; done
  find $CIBLE -mindepth 1 -type d -empty -delete
  chown -R root:root $CIBLE
  rm -rf $CIBLE.nouveau"

echo "Publié : $URL"
code=$(curl -sS -o /dev/null -w "%{http_code}" "$URL/" || true)
case "$code" in
  200) echo "Le site répond (HTTP $code)." ;;
  *) echo "Réponse inattendue : HTTP $code" ;;
esac
