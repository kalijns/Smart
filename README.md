# Smart — culture générale

Application de quiz de culture générale (QCM à 4 réponses), publiée sur
https://www.smart.scoremind.fr (accès sur invitation). Elle remplace Brillant, l'ancienne
application d'analyse d'échecs, supprimée.

- **6 thèmes, 26 sous-thèmes, 444 questions**, chacune avec une explication.
- **Mode vocal** : questions, réponses et corrections lues à voix haute ; réponse au micro
  (« B », « la deuxième », ou la réponse elle-même ; « répète », « stop »).
  La reconnaissance vocale existe dans Chrome, Edge et Safari, pas dans Firefox.
- **Progression** gardée dans le navigateur (localStorage) : les questions jamais vues puis ratées
  reviennent en priorité, et « Revoir mes erreurs » rejoue celles qui ont été ratées.
- Site statique (React + Vite), sans serveur ni compte.

## Développer

    npm install
    npm run dev      # http://localhost:5173
    npm test         # intégrité des questions, reconnaissance vocale, tirage des parties

## Ajouter des questions

Dans `src/data/<thème>.ts` : `{ q: 'Question ?', a: 'Bonne réponse', w: ['Faux 1', 'Faux 2', 'Faux 3'], e: 'Explication.' }`.
Les tests vérifient qu'il y a quatre réponses distinctes, une explication et aucune question en double.

## Publier

    bash scripts/deploy.sh

Le script lance les tests, construit `dist/` et le copie dans `/srv/brillant` sur le serveur
(alias SSH `vps-solfege`). Caddy sert ce dossier ; sa configuration (bloc `www.smart`, lien
d'invitation `BRILLANT_CODE`) se trouve dans `deploiement/Caddyfile` du projet analyse-solfege,
qui n'a pas à être modifié.
