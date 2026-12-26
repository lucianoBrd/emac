# Déploiement et SEO

[Retour au README](../README.md)

## Publication automatique

Le workflow [Automatic Deploy to GitHub Pages](../.github/workflows/main.yml)
s'exécute à chaque push sur `main`, notamment après la fusion d'une pull request.
Les modifications Pages CMS sont enregistrées sur une branche de travail, puis
fusionnées via une PR après réussite des contrôles obligatoires. Elles ne sont
pas enregistrées directement sur `main`, qui est protégée.

Avec Node.js 24, il installe les dépendances via `npm ci`, valide le contenu,
compile le site, vérifie le SEO, la PWA et le cache audio, puis publie sur GitHub
Pages. Si une étape échoue, la publication est interrompue.

Le déploiement utilise le secret GitHub Actions `GH_PAGES`, transmis à la commande
de publication via `GH_TOKEN`. Ce secret doit être configuré dans les paramètres
du dépôt ; il ne doit pas être enregistré dans les fichiers du site.

## Publication manuelle

Depuis un environnement disposant des droits GitHub nécessaires :

```bash
npm run github-build
npm run github-deploy
```

`github-build` appelle la compilation de production. `github-deploy` publie
`dist/emac/browser` sur le dépôt configuré dans `package.json`.
Lancer les [vérifications de contribution](contribution.md) avant de publier.

## SEO et publication statique

`npm run build` prérend les pages Angular, puis génère `sitemap.xml`,
`robots.txt` et `404.html` dans `dist/emac/browser` pour GitHub Pages.
Les pages des promotions et leurs galeries sont déduites de `PromotionDB.list`.
Une galerie vide ne produit pas de page indexable.

Chaque page possède son contenu HTML, son titre, sa description, son URL canonique
avec slash final et ses métadonnées de partage. Les pages d'erreur portent `noindex`.
GitHub Pages sert `404.html` avec un statut HTTP 404 pour les chemins inexistants.
Le déploiement utilise `--no-notfound` pour conserver cette page personnalisée.

## Vérifier le référencement

Dans Pages CMS, utiliser **Description de la page (SEO)** sur la fiche EMAC
ou sur une promotion. Décrire ce que le visiteur trouvera sur la page, sans
balises HTML. La galerie conserve sa propre description. Les descriptions
alimentent aussi les aperçus de partage et les données structurées JSON-LD.

Après `npm run build`, lancer `npm run test:seo`. Le contrôle parcourt les
URL du sitemap et vérifie notamment les titres, les descriptions, les liens
canoniques et les données structurées. Il compare le sitemap aux promotions
publiées et à leurs galeries, contrôle les liens vers les promotions et
vérifie la présence des images de partage dans le site compilé. L'accueil présente l'école comme
`EducationalOrganization`. Les autres pages incluent un fil d'Ariane
`BreadcrumbList` dont chaque étape renvoie à une URL du sitemap.

Après publication, ouvrir [Search Console](https://search.google.com/search-console/)
avec un compte ayant accès à la propriété `st-cyr-emac.org`. Vérifier la
lecture du [sitemap](https://st-cyr-emac.org/sitemap.xml), puis inspecter
l'accueil et les fiches modifiées pour connaître leur état d'indexation et
l'URL canonique retenue par Google. Consulter les signaux Web essentiels sur
mobile lorsque suffisamment de données de visiteurs sont disponibles.
Une simulation Lighthouse locale ne mesure pas l'expérience des visiteurs.

`npm run generate-mpa` reste disponible pour régénérer les fichiers SEO après
une compilation ; cette commande ne copie plus l'accueil sur les autres pages.
Le domaine utilisé par Angular et les scripts de publication est défini dans
`src/app/shared/data/site.json`, sans barre oblique finale.
