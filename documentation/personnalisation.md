# Personnalisation

[Retour au README](../README.md)

## Styles SCSS

Les styles globaux sont définis dans `src/styles.scss`, qui importe le thème
`public/assets/scss/app.scss`. Les composants possèdent aussi leurs propres
fichiers SCSS.

`app.scss` utilise `@use` pour charger le CSS précompilé de Bootstrap, les
styles du carrousel Owl, les icônes et le thème EMAC. `inner-page.scss` regroupe
les règles du thème, y compris les variantes responsive, sombre et RTL.
Chaque module qui utilise la palette importe `theme/_variable.scss` directement.
Pour ajouter des styles, utiliser `@use` et les modules natifs comme `sass:map`.
Angular refuse les anciens imports Sass et les fonctions globales obsolètes
pendant les tests et la compilation.

Angular génère les polices d’icônes WOFF2 dans `media/` avec une empreinte
dans leur nom. Les sources SCSS et le dossier de polices d’origine sont exclus
de la copie de `public/`. Après compilation, `npm run test:pwa` vérifie que le
CSS et le service worker référencent les mêmes polices.

PurgeCSS analyse les modèles Angular, le TypeScript et les fiches JSON.
`scripts/theme-css.cjs` conserve les classes ajoutées par les bibliothèques et
reconstitue les noms des icônes issues du CMS. Si une nouvelle classe est assemblée
dynamiquement, vérifier sa présence dans le CSS compilé et compléter la liste
`safelist` si nécessaire.

Pour modifier le rendu, partir de ces fichiers et vérifier le résultat sur les
pages de l'école, des promotions et des galeries, sur ordinateur et mobile.

## Navigation

Deux composants de navigation sont disponibles dans
`src/app/shared/components/navigation` :

- `menu` : menu horizontal.
- `center-menu` : menu avec logo centré.

Ils utilisent `NavService`, dans `src/app/shared/service/nav.service.ts`, et
gèrent l'ouverture du menu sur les petits écrans. Les liens vers les promotions
suivent le contenu publié.

## Thème et textes communs

`src/app/shared/data/config.ts` contient `ConfigDB`, notamment :

- `inMaintenance` pour le mode maintenance.
- `data.settings.layout_type` pour la direction du thème (`ltr` ou `rtl`).
- `data.settings.layout_version` pour la variante (`light` ou `dark`).
- `wordings` pour les libellés communs de l'interface.

Le comportement de changement de thème est géré par
`src/app/shared/service/customizer.service.ts`.

Les textes et médias de l'école et des promotions se modifient depuis
[Pages CMS](../README.md#gestion-des-promotions-avec-pages-cms).
Leur organisation technique est décrite dans le [guide du contenu](contenu.md).

## Dépendances visuelles

Les bibliothèques utilisées comprennent Bootstrap, ng-bootstrap,
vanilla-tilt et ngx-owl-carousel-o. La fiche et la galerie partagent la
visionneuse `src/app/promotions/promotions-gallery/gallery-viewer`, qui utilise
les fenêtres modales de ng-bootstrap. Consulter
[package.json](../package.json) pour la liste et les versions du projet.
