# Smart — culture générale

Application de culture générale publiée sur https://www.smart.scoremind.fr (accès sur invitation).
Elle remplace Brillant, l'ancienne application d'analyse d'échecs, supprimée.

Pour l'instant, `site/` ne contient qu'une page « bientôt disponible ».

## Publier

    bash scripts/deploy.sh

Le script copie `site/` dans `/srv/brillant` sur le serveur (alias SSH `vps-solfege`). Caddy sert ce
dossier ; sa configuration (bloc `www.smart`, lien d'invitation `BRILLANT_CODE`) se trouve dans
`deploiement/Caddyfile` du projet analyse-solfege.
