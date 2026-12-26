# Organisation du contenu

[Retour au README](../README.md)

- `content/promotions/*.json` : une fiche par promotion, source du contenu.
- `content/emac.json` : la fiche de l’école.
- `scripts/generate-content.mjs` : validation et génération de tous les contenus.
- `scripts/generate-emac.mjs` : adaptation de la fiche EMAC aux composants.
- `src/app/shared/data/emac.generated.json` : contenu EMAC généré et ignoré par Git.
- `.pages.yml` : formulaires, médias et droits de modification dans Pages CMS.
- `scripts/cms-config.mjs` : lecture de la configuration et résolution des composants.
- `scripts/content-validation.mjs` : validation des champs et des fichiers référencés.
- `scripts/content-sections.mjs` : conversion des paragraphes, chants, albums et réseaux sociaux.
- `scripts/generate-promotions.mjs` : adaptation des promotions aux modèles Angular.
- `src/app/shared/data/promotions.generated.json` : fichier généré et ignoré par Git.
- `src/app/shared/data/site-index.generated.json` : données de navigation, de référencement et des cartes de promotion, générées et ignorées par Git.
- `src/app/shared/data/promotion.ts` : chargement et conversion des dates.
- `src/app/shared/models` : modèles des composants.

`npm install` / `npm ci` et `npm run build` génèrent automatiquement les données.
`npm start` et `npm run watch` surveillent les fichiers de contenu ; une
modification valide est rechargée, une modification invalide est signalée dans le
terminal en conservant la dernière version valide. Pour générer manuellement :
`npm run content:generate`. Pour les tests de validation : `npm run test:content`.

Le menu, le carrousel et la liste utilisent les résumés de `site-index.ts`. Les
textes complets, les chants et les galeries des promotions se chargent à
l’ouverture des pages de détail ou de galerie.

## Formulaires et validation

Les [composants Pages CMS](https://pagescms.org/docs/configuration/components/)
de `.pages.yml` définissent les champs communs aux deux formulaires.
Les champs `song.music` et `album` utilisent tous deux `component: audio`.
Chaque champ peut préciser son libellé et ses contraintes. La génération résout
ces références avant de valider les fichiers JSON.

Pour les sections facultatives (`about`, `song`, `album`, `footer`) et les
enregistrements `song.music`, les champs internes restent facultatifs dans le
formulaire Pages CMS afin de permettre une section vide. Les obligations liées
aux modèles sont ajoutées par `validationFields` dans
`scripts/content-validation.mjs` uniquement lors de la validation du contenu.

Une section absente ou entièrement vide, y compris les paragraphes vides de
l'éditeur, n'est pas publiée. Dès qu'elle est renseignée, ses champs nécessaires
sont vérifiés : par exemple un chant doit avoir un nom, une histoire de l'insigne
doit avoir un titre et une image. L'enregistrement audio peut rester vide même
si le chant est renseigné. Les sections obligatoires de la fiche EMAC conservent
leurs champs obligatoires dans le CMS.

## Chemins des médias dans Pages CMS

Les champs image et fichier des fiches JSON utilisent les préfixes publics
définis par `media.output` dans `.pages.yml` : `/assets/images/...` pour les
images et vidéos, `/assets/music/...` pour les chants. Le `/` initial est
nécessaire pour que Pages CMS convertisse le chemin public vers le fichier du
dépôt, par exemple `/assets/images/logo/emac.svg` vers
`public/assets/images/logo/emac.svg`, et affiche son aperçu dans l'éditeur.

Les fichiers restent dans `public/assets` ; ne pas ajouter `public/` dans les
valeurs des fiches. `npm run test:content` vérifie aussi la correspondance des
chemins enregistrés avec les bibliothèques de médias et les fichiers du dépôt.

## Optimisation des images

Après validation, `scripts/optimize-images.mjs` traite les images de l’école et
des promotions publiées avec Sharp. Les originaux et les fiches du CMS restent
intacts. Le site conserve les URL d’origine accessibles et utilise les versions
WebP plus légères dans ses données générées.

| Usage                | Côté le plus long visé |
| -------------------- | ---------------------: |
| Image ou fond        |               1 920 px |
| Logo ou insigne      |                 800 px |
| Miniature de galerie |                 640 px |

Sharp respecte les proportions et l’orientation sans agrandir l’image. Pour
les JPEG et PNG, la conversion utilise une qualité WebP de 82. Les WebP et
AVIF sont traités uniquement s’ils dépassent la taille visée. Le site conserve
l’original si la conversion est plus lourde ou de même poids. Les SVG, GIF,
ICO et images animées restent inchangés.

La galerie utilise en priorité la miniature choisie dans le CMS. À défaut,
elle utilise la photo redimensionnée ou, pour une vidéo locale, l’insigne
de la promotion. La visionneuse utilise la grande image ou la vidéo.

`npm run content:generate` génère les fichiers dans `generated/cms-images/`,
ignoré par Git. Angular les publie sous `/assets/optimized/`. Leur nom dépend
du contenu et des paramètres de conversion. Remplacer une image sous le même
nom actualise donc sa version optimisée. La génération suivante réutilise les
versions valides et retire les fichiers générés devenus inutiles.
`npm start` surveille aussi les fichiers de `public/assets/images/`.
