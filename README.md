# Youssou Sall — Portfolio

Portfolio français responsive en HTML, CSS et JavaScript natif. Le rendu 3D utilise Three.js. Node.js 20+ recommandé.

## Lancement

```bash
npm install
npm run dev
```

Ouvrir l’adresse affichée dans le terminal (http://localhost:5173 par défaut). Si le port est occupé, le serveur essaie automatiquement les suivants, jusqu’à 5193. `npm install` installe le moteur 3D. Le site sert ensuite les modules localement.

```bash
npm run build
npm run preview
```

Le dossier `dist/` est autonome et peut être servi par un hébergement statique. Ne pas ouvrir directement index.html avec file://. Les Google Fonts sont facultatives : des polices système prennent le relais hors connexion.

## Atelier 3D

Le scroll natif pilote la caméra dans une scène Three.js créée en code. Les trois chapitres montrent le poste de développement, les couches d’une application et une chaîne DevSecOps de démonstration. Les textes et les liens sont en HTML. Le bouton de pause, la préférence de réduction des mouvements, le mode économie de données et l’absence de WebGL2 donnent accès à des vues fixes tirées de la scène.

Le rendu est déclenché à la demande avec une densité de pixels plafonnée sur mobile. Le build statique copie les modules Three.js et leur licence dans `dist/vendor/`. La vidéo secondaire reste disponible dans les projets et se lance à la demande.

Les deux séquences WebP et `scripts/prepare-media.py` proviennent de la version précédente. Les séquences ne sont plus demandées pendant la visite.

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
