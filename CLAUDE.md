# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Smart est un quiz de culture générale en français (QCM à 4 réponses, mode vocal), publié sur https://www.smart.scoremind.fr. Site statique React + Vite + TypeScript : ni serveur, ni compte, ni routeur, ni bibliothèque d'état.

## Commandes

    npm run dev                                # http://localhost:5173
    npm test                                   # tous les tests (vitest, environnement node, sans DOM)
    npx vitest run src/lib/quiz.test.ts        # un seul fichier
    npx vitest run -t "même question"          # un seul test, par son nom
    npx tsc                                    # vérification des types (pas de linter)
    npm run build                              # tsc puis vite build, dans dist/
    bash scripts/deploy.sh                     # tests + build + mise en ligne

`deploy.sh` publie directement sur le site public, et un push GitHub est visible aussi : ne lancer ni l'un ni l'autre sans accord explicite de l'utilisateur.

## Conventions

Tout est en français : interface, commentaires, messages de commit, noms de tests, et une bonne partie des identifiants (`paliers`, `priorite`, `ecoute`). Les types et l'API des composants sont plutôt en anglais (`Entry`, `buildRound`, `onStart`). Suivre l'usage du fichier modifié.

## Architecture

**Banque de questions → partie → écran.** Chaque `src/data/<thème>/<sous-thème>.ts` déclare ses questions par niveau avec `sous()` ; `src/data/<thème>.ts` les regroupe en thème, et `src/data/index.ts` exporte `THEMES`. `entries()` (`src/lib/quiz.ts`) aplatit le tout en `Entry[]` avec un identifiant par question ; `buildRound()` en tire une partie de `QuizItem` aux réponses mélangées. Toute la banque est dans le bundle.

**`App.tsx` détient tout l'état** : l'écran courant (union `Screen` : home, theme, quiz, results), les statistiques et les réglages, recopiés dans localStorage par des effets. Les composants de `src/ui` reçoivent tout par props.

**Identifiants et progression.** L'identifiant d'une question est `<id du sous-thème>:<empreinte du texte de la question>`, et c'est la clé des statistiques enregistrées chez les joueurs. Reformuler une question, ou changer l'id d'un sous-thème, leur fait perdre la progression correspondante ; modifier les réponses, l'explication ou le niveau, ou réordonner les questions, est sans effet. Un nouveau réglage doit avoir une valeur dans `DEFAULT_SETTINGS` : elle complète les réglages déjà enregistrés.

**Tirage** (`buildRound`) : jamais vues, puis ratées la dernière fois, puis les mieux sues en dernier. Si un niveau manque de questions, il est complété par les niveaux voisins. Le hasard (`rng`) est un paramètre, pour les tests.

**Mode vocal**, en trois parties :
- `src/lib/voice.ts` enveloppe les API du navigateur et contient les contournements de bogues de Chrome et Safari (découpage en phrases, références gardées, délai de secours, `unlockSpeech()` à appeler dans un clic) : ne pas les simplifier.
- `src/lib/voiceMatch.ts` interprète les transcriptions (lettre, numéro, texte de la réponse, commande) avec des fonctions pures : c'est là que vont les cas de reconnaissance, avec leur test.
- L'effet principal de `src/ui/Quiz.tsx` enchaîne lecture, écoute, correction et question suivante. Il s'annule par le drapeau `annule` (à revérifier après chaque `await`) et lit `pick`, `next` et les réglages par des refs, pour ne pas relancer la lecture à chaque rendu.

**Style** : un seul fichier, `src/styles.css` ; la couleur du thème passe par la variable CSS `--c` (fonction `accent()` de `src/ui/common.tsx`).

## Ajouter des questions

Format : `{ q, a: 'bonne réponse', w: [trois fausses], e: 'explication' }`, sous la clé de niveau 1 à 5.

`src/data/data.test.ts` impose au moins 20 questions par niveau dans chaque sous-thème, une explication, aucune question en double dans toute la banque, et quatre réponses distinctes **après `normalize()`** : les réponses qui ne diffèrent que par les accents, la casse, la ponctuation ou les symboles sont refusées, car la voix ne les distingue pas. La liste des thèmes y est aussi écrite en dur : la mettre à jour pour ajouter ou renommer un thème.

## Hébergement

`deploy.sh` copie `dist/` dans `/srv/brillant` par l'alias SSH `vps-solfege`. Le dossier garde volontairement l'ancien nom du projet, et il est monté dans le conteneur Caddy : remplacer son contenu, jamais le dossier lui-même. La configuration Caddy est dans un autre projet, analyse-solfege (`deploiement/Caddyfile`, bloc `www.smart`) ; publier Smart ne la modifie pas.
