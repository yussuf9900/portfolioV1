# Youssou Sall — Portfolio

Portfolio français responsive en HTML, CSS et JavaScript natif. Aucune dépendance npm. Node.js 20+ recommandé.

## Lancement

```bash
npm install
npm run dev
```

Ouvrir l’adresse affichée dans le terminal (http://localhost:5173 par défaut). Si le port est occupé, le serveur essaie automatiquement les suivants, jusqu’à 5193. `npm install` est facultatif : aucune dépendance externe n’est nécessaire.

```bash
npm run build
npm run preview
```

Le dossier `dist/` est autonome et peut être servi par un hébergement statique. Ne pas ouvrir directement index.html avec file://. Les Google Fonts sont facultatives : des polices système prennent le relais hors connexion.

## Choix des vidéos

Les deux sources font 10 secondes, en 1920 × 1080 à 24 images/seconde. Planches de comparaison : `analysis/video-0.jpg` et `analysis/video-1.jpg`.

- **Camera traveling through digital** : progression cohérente entre tunnel de code cyan, interfaces mobiles, réseau et boucliers dorés, puis accélération en particules. Le travelling continu convient particulièrement au scroll. Les interfaces générées sont des éléments d’ambiance : leur texte ne doit pas servir de contenu lisible. Une ombre sur la gauche protège la lisibilité du texte du hero.
- **Cybernetic hand shattering glitch** : couloir vert, silhouettes rouges, fragments magenta et portail bleu. Plus spectaculaire et plus proche d’un jeu à la première personne, avec des ruptures visuelles plus rapides. Elle complète le projet mais serait trop agitée sous la présentation professionnelle.
- **Décision** : première vidéo dans le hero ; seconde dans un film optionnel lancé volontairement près des projets. Pas de fusion, pour préserver le rythme cohérent de la première et éviter une rupture chromatique. Audio supprimé du film secondaire.

## Médias et performance

- Desktop : 120 images WebP, 1280 × 720, 12 images par seconde, environ 6 Mo au total.
- Mobile / économie de données : 60 images WebP, 640 × 360, 6 images par seconde, environ 1,3 Mo au total.
- Le scroll choisit l’image sur l’ensemble des 10 secondes ; aucun défilement n’est intercepté.
- Chargement de l’image demandée et de ses voisines, trois requêtes concurrentes maximum, cache applicatif limité à 18 images. La dernière image disponible reste visible pendant le chargement. Le cache HTTP permet de revisiter une partie déjà chargée.
- Fond statique dès l’affichage. Canvas limité à un ratio de pixels de 1,5. `prefers-reduced-motion` affiche une image fixe ; le bouton du hero permet aussi de suspendre la séquence et les transitions.
- Film secondaire compressé à 960 px, `preload="none"`, lecture seulement sur demande et pause à la fermeture.

Pour régénérer les médias avec Python 3 et FFmpeg (support WebP), depuis la racine :

```bash
python3 scripts/prepare-media.py
```

Le script utilise `imageio-ffmpeg` si installé, sinon la commande `ffmpeg` (ou le chemin indiqué dans `FFMPEG`). Les vidéos originales restent intactes et ne sont pas copiées dans le build.

## Contenu

Les cinq cartes sont des liens accessibles au clavier. Leur propriété `url` dans `main.js` vaut actuellement `#` : la remplacer par l’adresse du projet déployé. Les aperçus sont des compositions graphiques HTML/CSS, pas des captures des applications. Aucun dépôt, date de formation, niveau de maîtrise ou résultat chiffré n’a été inventé. Ajouter les vrais liens et captures lorsqu’ils sont disponibles dans `main.js`.

Contact par email, téléphone et LinkedIn : aucun faux formulaire ni backend nécessaire. La timeline suit l’ordre communiqué, sans dates supposées. Les contenus et technologies se modifient dans `index.html` et `main.js`, le style dans `style.css`.

## Vérification

Vérifications effectuées dans Chrome : build statique réussi, contrôle visuel desktop et mobile, aucune erreur JavaScript détectée, aucun débordement horizontal aux largeurs 320, 390, 768 et 1440 px, progression au scroll, ouverture des fiches, fermeture par Échap, lecture du film et pause à sa fermeture, menu mobile et préférence de réduction des mouvements. Refaire ces contrôles après modification.

## Diplômes, certifications et CV

Le PDF fourni le 14 septembre 2026 est disponible dans `public/documents/CV-Youssou-Sall.pdf`. Il est servi sans modification par le bouton de téléchargement (`cvUrl` dans `main.js`). Pour le remplacer, conserver le même nom et lancer `npm run build`.

Les établissements, dates, expériences et certifications ont été recoupés le 14 septembre 2026 avec le profil LinkedIn connecté de Youssou Sall. Le portfolio reprend les certifications Cisco, FORCE-N et Coursera visibles sur le profil. Le PDF téléchargeable reste le document original fourni et n’a pas été modifié.

Le lien déployé de Clash of Titans provient de la publication LinkedIn du projet et pointe vers `https://football-simulation.vercel.app/`. Les autres projets conservent temporairement `#` dans `main.js`.

Animations supplémentaires : entrée progressive du hero, particules, lueur du titre, rotation des étoiles, indicateurs pulsés, apparition décalée des cartes et inclinaison avec éclairage au pointeur sur ordinateur. Le bouton de pause et `prefers-reduced-motion` neutralisent ces effets.

## Expérience sonore

Portrait original dans `public/media/youssou-sall.png` : carte en perspective dans le hero, anneaux en rotation 3D, badges flottants et inclinaison au pointeur. Sur mobile, le portrait passe sous le texte. Le bouton de pause et la préférence de réduction des mouvements désactivent les animations.

Une ambiance mélodique de huit secondes tourne en boucle pendant la visite, avec des sons au clic, au survol des liens, à la navigation clavier et au défilement. Le son est activé par défaut : une lecture automatique est tentée, puis relancée au premier clic ou appui clavier si le navigateur la bloque. Le bouton affiche l’état réel de lecture et permet de couper le son à tout moment. L’ambiance se coupe en arrière-plan. Tous les sons sont synthétisés localement avec Web Audio API, sans téléchargement audio.
