# Smart — culture générale

Application de quiz de culture générale (QCM à 4 réponses), publiée sur
https://www.smart.scoremind.fr (site public).

- **6 thèmes, 26 sous-thèmes, plus de 2 600 questions**, chacune avec une explication.
- **5 niveaux de difficulté** : au moins 20 questions par niveau dans chaque sous-thème.
  On choisit un niveau de 1 à 5, ou le mode « progressif », qui commence facile et finit difficile.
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

Chaque sous-thème a son fichier, `src/data/<thème>/<sous-thème>.ts`, avec les questions rangées par niveau :

    export default sous('art-musees', 'Musées connus', {
      1: [{ q: 'Question ?', a: 'Bonne réponse', w: ['Faux 1', 'Faux 2', 'Faux 3'], e: 'Explication.' }, …],
      2: […], 3: […], 4: […], 5: […],
    });

Les tests vérifient qu'il y a au moins 20 questions par niveau, quatre réponses distinctes (même
une fois réduites à ce que la reconnaissance vocale peut entendre), une explication et aucune
question en double.

## Publier

    bash scripts/deploy.sh

Le script lance les tests, construit `dist/` et le copie dans `/srv/brillant` sur le serveur
(alias SSH `vps-solfege`). Caddy sert ce dossier ; sa configuration (bloc `www.smart`) se trouve
dans `deploiement/Caddyfile` du projet analyse-solfege, qu'une publication ne modifie pas.
Le dossier du serveur garde l'ancien nom du projet, « brillant » : le renommer obligerait à
modifier le docker-compose d'analyse-solfege et à recréer son conteneur Caddy.
