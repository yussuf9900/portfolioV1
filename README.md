# Youssou Sall — Portfolio

Portfolio statique français en HTML, CSS et JavaScript natif (sans dépendance npm). Node.js 20+ recommandé.

## Commandes

```bash
npm run dev      # serveur local (http://localhost:5173 par défaut)
npm run build    # génère dist/ autonome
npm run preview  # sert dist/ localement
```

## Architecture

- `index.html` : structure sémantique complète (accueil « Le Signal », vitrine pré-rendue, profil, parcours, diplômes, contact, métadonnées SEO / Open Graph).
- `style.css` : design système ivoire texturé, graphite et accent unique cyan électrique, scène SVG/CSS « Le Signal », mise en page responsive et modes fixes (`prefers-reduced-motion`, mobile, économie de données).
- `data/projects.js` : source unique de vérité pour la vitrine, le catalogue filtrable (langage + framework/bibliothèque), le regroupement Formation et les études de cas modales.
- `main.js` : génération dynamique des filtres à partir de `data/projects.js`, filtrage combiné, modales accessibles (`<dialog>`), menu mobile et contrôle de l’animation du signal.
- `public/media/projects/` : captures WebP optimisées des applications déployées.
- `public/documents/CV-Youssou-Sall.pdf` : CV PDF conservé tel que fourni.

## Notes d’accessibilité et de performance

- Accès direct à `#erga` sans animation bloquante ni défilement capturé.
- Contenu essentiel, liens vérifiés et projets vitrine lisibles en HTML sans JavaScript.
- Navigation clavier complète, lien d’évitement, focus visible et respect de `prefers-reduced-motion`.
- Aucun son automatique ; séquence vidéo bonus chargée uniquement au clic (`preload="none"`).
