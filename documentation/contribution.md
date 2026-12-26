# Contribuer

[Retour au README](../README.md)

1. Créer une branche à partir de `main`.
2. Effectuer les modifications sur cette branche.
3. Exécuter les vérifications ci-dessous.
4. Créer une pull request vers `main` et faire relire les changements.
5. Après fusion, GitHub Actions reconstruit et déploie le site automatiquement.

Pour lancer tous les contrôles de la pull request en une seule commande,
exécuter `npm run verify` avec Chrome installé. La commande s’arrête au premier
échec. Les sections suivantes détaillent chaque étape.

## Format et lint

Pour corriger le format et les erreurs de lint corrigeables automatiquement :

```bash
npm run format
npm run lint:fix
```

Relire les modifications avant de les enregistrer dans Git. Le formatage ignore
les fichiers exclus par `.gitignore`, notamment les sorties de compilation et
les fichiers temporaires.

Pour vérifier sans modifier les fichiers :

```bash
npm run format:check
npm run lint
```

Le hook [pre-push](../.github/hook/pre-push) lance ces deux vérifications sans
modifier les fichiers et bloque le push si l'une échoue. En cas d'échec, corriger
les problèmes, puis enregistrer les modifications avant de pousser à nouveau.

## Tests

```bash
npm run test:content
npm run test:audio
npm test -- --watch=false --browsers=ChromeHeadless
npm run test:cms
npm run build
npm run test:seo
npm run test:pwa
npm run test:ui
```

Les tests Angular utilisent Chrome en mode sans interface graphique.
Les tests SEO, PWA et d’interface nécessitent une compilation réussie dans
`dist/emac/browser`. Playwright utilise Chrome installé sur la machine
(`CHROME_BIN` permet de préciser son emplacement). Le test d’interface vérifie
le menu, la fenêtre de confidentialité et les galeries après optimisation CSS,
à 390 et 1 440 pixels de large. Les captures sont enregistrées dans `tmp/ui/`.

## Vérifications sur les pull requests

Le workflow [Pull Request Checks](../.github/workflows/pull-request.yml) lance
trois contrôles distincts avec Node.js 24 et les dépendances de `package-lock.json` :

- `format:check` : format Prettier, hors fichiers ignorés par Git.
- `lint` : analyse ESLint.
- `Tests` : validation du contenu, cache audio, tests Angular, automatisation CMS,
  compilation, SEO, PWA et rendu de production.

Une nouvelle modification de la PR annule les vérifications précédentes encore
en cours. Le déploiement est décrit dans le [guide de publication](deploiement.md).

Pour créer et fusionner automatiquement les PR de contenu après validation,
consulter le [guide de publication CMS](publication-cms.md).
