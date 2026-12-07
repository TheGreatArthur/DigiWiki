# DigiWiki — Rétro-ingénierie UI/UX Time Stranger, prompt d'application, analyse de bugs

---

## 1. Rétro-ingénierie de l'écran « Digivolution »

### 1.1 Grille de l'écran (référence 1920×1080)

| Zone | Position | Contenu |
|---|---|---|
| Titre | x 100–420, y 50–110 | Barre verticale bleue 6 px, puis « Digivolution » (D jaune-orange, reste blanc). Écho du titre en bleu marine derrière, décalé de +12 px x / −4 px y, opacité ~35 %. |
| Arbre | x 130–495, y 120–800 | 2 colonnes de cases (≈120×95), 6 cases par colonne, pas vertical ≈100 px. |
| Panneau info | x 518–1126, y 130–890 | Bandeau d'en-tête + fiche. Fond noir bleuté translucide (~75 %), aucun arrondi. |
| Vitrine | x 1150–1850, y 280–1000 | Modèle 3D à taille réelle, sans cadre, posé « dans le vide ». |
| Historique | x 1175–1360, y 85–175 | Titre « Digivolution History » + chaîne d'icônes 48 px séparées par « - ». L'icône courante est encadrée de coins (crochets), pas d'un carré plein. |
| Sélecteur d'équipe | x 1480–1820, y 40–100 | `L2` ◀ portraits carrés ▶ `R2`. Le portrait actif est plus grand, bord blanc ; les autres sont réduits. |
| Aide | x 125, y 915 | Phrase d'aide contextuelle blanche, une seule ligne. |
| Boutons | x 1500–1740, y 1015 | Icône de bouton (cercle blanc + glyphe) + verbe : « Confirm », « Back ». |

### 1.2 Arbre (colonnes De-Digivolution / Digivolution)
- **Case de base** : en haut, entre les deux colonnes, décalée vers le haut. Bord blanc épais (4 px) et liseré intérieur. Au-dessus : « Base Digimon » en jaune et le nom en blanc, petite taille.
- **Colonnes** : en-tête « De-Digivolution » en blanc, « Digivolution » en vert-teal.
- **Cases** : rectangles sombres, bordure 1 px gris-bleu. Trois états :
  - *connu* : portrait ;
  - *inconnu* : silhouette noire du Digimon sur fond sombre ;
  - *vide* : grande diagonale fine gris clair.
- **Badges** :
  - en haut à gauche : carré 22 px, coche verte = conditions remplies, croix rouge = non remplies ;
  - en bas à gauche : icône d'attribut ronde (Vaccine / Data / Virus / Free).
- **Connecteurs** : un trait vertical part de la base. Chaque case reçoit un petit trait horizontal (~14 px), et des tirets courts ponctuent le trait vertical à hauteur de chaque case. Les traits sont blancs côté De-Digivolution et teal côté Digivolution. La colonne Digivolution a deux traits parallèles (un par niveau d'imbrication).
- **Sélection** : la case survolée prend un contour cyan lumineux avec un remplissage teal à ~25 % (image 2 : toute la colonne passe en teal quand on la parcourt).

### 1.3 Panneau info
- **Bandeau** pleine largeur, 34 px :
  - mode *Base* : dégradé vertical gris-bleu clair → sombre, texte blanc centré « Base Digimon » ;
  - mode *Digivolve* (aperçu d'une évolution) : bandeau cyan saturé, case à cocher blanche à gauche, texte « Digivolve » en sombre, sous-titre « Values Displayed Are at Digimon's Max Level ».
- **En-tête** : nom 44 px blanc semi-gras. Dessous, une ligne : icône d'attribut + « Vaccine / Dinosaur / Champion » en orange-jaune, séparés par « / » espacés.
- **Niveau** à droite : « Level » petit et orange, valeur 52 px jaune, « /25 » blanc petit dessous et à droite.
- **Stats**, deux colonnes :
  - à gauche : HP et SP en « valeur / max (bonus) », le bonus en bleu entre parenthèses ; barre HP jaune et barre SP blanche, 6 px, pleine largeur de la colonne ; EXP avec une barre plus fine ;
  - à droite : ATK, DEF, INT, SPI, SPD alignés à droite, chiffres tabulaires.
- **Sections** (« Attribute Resistance », « Special Skills »…) : barre sombre plus claire que le panneau, titre centré ou à gauche avec icône. Pour les listes, « SP » est aligné à droite dans l'en-tête.
- **Lignes** : 30 px de haut, séparées par un filet blanc à 8 %. Les cases vides affichent « Empty » en gris 45 %.
- **Rythme** : aucun espace perdu. Chaque bloc colle au suivant avec un écart de 8–12 px. La densité est celle d'un écran de jeu, pas d'une landing page.

### 1.4 Ambiance
- Fond : noir → bleu nuit, lumière diffuse en haut à gauche, aucun motif.
- Particules : petites stries verticales blanches (1×3 à 2×6 px), opacités variées, quelques-unes floues. Elles flottent lentement.
- **Stinger de transition** (image 1, en bas à gauche) : bandeau parallélogramme jaune-orange avec contour noir et texte « DIGIVOLUTION » en italique gras blanc, contour noir. Il entre en glissant depuis la gauche quand une action importante est confirmée, puis ressort.
- Typo : sans-serif humaniste à chasse normale, proche de FOT-Rodin, la famille des jeux Bandai. Les chiffres sont tabulaires. Aucun effet néon, aucun arrondi supérieur à 2 px, aucune ombre portée de « carte ».

### 1.5 Écran de combat (image 3), à réserver pour la future V-Pet
- **Roue de commandes** en bas à gauche : disque central « Attack » orange, anneau segmenté (Guard, Skills, Change, Items) en gris translucide, le segment actif en orange.
- **Ordre des tours** à droite : portraits ronds empilés verticalement, reliés par un trait, l'actif plus grand.
- **Plaques d'équipe** en bas à droite : parallélogrammes sombres empilés contenant nom, badge de niveau, HP (rouge-orange), SP (jaune) et valeurs numériques. La plaque active est décalée vers la gauche.

---

## 2. Prompt à me redonner

> Copie tout le bloc ci-dessous dans le chat pour lancer l'application.

```text
Applique sur DigiWiki (repo TheGreatArthur/DigiWiki) la refonte « Time Stranger fidèle » décrite
dans docs/ts-ui-prompt.md sections 1 et 3. Une branche feat/2-ts-faithful-ui, une PR, CI verte,
puis merge. Contraintes :

LAYOUT (desktop ≥1280 px, sans scroll de page à 1920×1080 ni à 1440×900)
- Écran unique en 3 zones comme le jeu : arbre à gauche (2 colonnes + case Base en haut au centre),
  panneau info au centre (largeur fixe ~600 px), vitrine artwork à droite.
- En haut à gauche, titre « Database » au format du jeu : barre bleue, D jaune, écho bleu derrière.
- En haut à droite, sélecteur de version au format « L2 ◀ portraits ▶ R2 » (touches Q/E), le
  portrait actif plus grand. Les séries deviennent un 2ᵉ niveau du même sélecteur (touches 1-4),
  plus de rangée d'onglets séparée.
- Sous le sélecteur de version, « Digivolution History » avec icônes 48 px séparées par « - »,
  l'icône courante encadrée de crochets d'angle.
- La rangée « roster complet » sort de l'écran principal : elle devient un tiroir « Roster »
  (touche R) qui glisse depuis le bas, grille par stade.
- En bas à gauche, une phrase d'aide contextuelle d'une ligne qui change selon le focus.
  En bas à droite, prompts de touches façon manette (cercle blanc + glyphe).

ARBRE
- Cases rectangulaires sombres (pas de fond LCD dans l'arbre), sprite centré en pixelated.
  Le fond LCD de la version ne reste que dans la case Base et le sélecteur.
- États : connu (sprite), autre appareil (sprite + badge ↗), case vide (diagonale fine).
- Badge d'attribut rond en bas à gauche. Badge haut-gauche réservé aux évolutions hors charte
  (Jogress / autre version) : petit carré orange avec ↗.
- Connecteurs exactement comme le jeu : trait vertical, tirets à chaque case, traits blancs à gauche
  et teal à droite. Les traits sont calculés, pas dessinés en pseudo-éléments fixes, pour rester
  justes avec 1 à 9 cases.
- Au-delà de 6 évolutions, la colonne défile verticalement et affiche ▲▼.

PANNEAU INFO
- Bandeau « Base Digimon » (dégradé gris) ; en aperçu d'évolution, bandeau cyan
  « Digivolution » ou « De-Digivolution » avec une case cochée.
- Nom 44 px, ligne attribut / stade en orange avec icône d'attribut.
- À droite : « Stage » + chiffre romain en jaune (à la place de Level).
- Stats en 2 colonnes alignées comme HP/ATK : colonne gauche Power (barre jaune), DP (barre
  blanche), Min Weight ; colonne droite Heal Doses, Sleep Time, Hunger Loss, Strength Loss.
  Barres relatives au max DE LA SÉRIE, pas du dataset entier.
- Sections façon « Special Skills » : « Requirements » (en aperçu) ou « Digivolves To » /
  « Digivolves From » (en base). Une ligne par alternative, lettres A/B/C en teal, coût à droite
  quand il existe (ex. « 15+ Battles »). Les lignes manquantes affichent « — » en gris,
  jamais d'espace vide.

VITRINE
- Artwork grand, sans cadre, ombre au sol en ellipse floue, légère respiration
  (translateY 4 px, 3 s), désactivée en prefers-reduced-motion.
- Stinger « DIGIVOLUTION » (bandeau parallélogramme jaune, texte italique) à chaque
  confirmation d'une évolution (Enter / clic), 600 ms, désactivé en reduced-motion.

TYPO & COULEURS
- Une seule famille humaniste proche de Rodin (M PLUS 1 ou équivalent libre), en local via
  @fontsource, plus de Google Fonts. Chiffres en font-variant-numeric: tabular-nums.
- Palette : fond #05070f → #0b1638, panneau rgba(6,10,22,.78), texte #f2f4f8, gris #8b93a7,
  jaune #ffc400, orange #ffa726, teal #2fd6b0, cyan #33e1ff, rouge #e5484d.
  Aucun arrondi > 2 px, aucune ombre de carte, aucun glow sauf la case sélectionnée.

MOBILE (< 760 px)
- Ordre vertical : sélecteur, case Base + artwork côte à côte, panneau info, puis arbre en 2
  colonnes. Le tap sur une évolution ouvre l'APERÇU ; un 2ᵉ tap ou le bouton « Digivolve »
  navigue. Les prompts clavier sont masqués.

ANTI-SLOP (bloquant)
- Aucun texte marketing, aucune phrase d'intro, aucun emoji, aucun « Welcome », aucun faux
  compteur, aucune icône décorative sans fonction.
- Pas de glassmorphism, pas de dégradés arc-en-ciel, pas de cartes arrondies avec ombre,
  pas d'animations au scroll.
- Chaque libellé reprend le vocabulaire du jeu ou de Humulos. Si une donnée manque, « — ».
- Le code reste sobre : pas de commentaires évidents, pas de composants « Fancy*/Glow* ».

BUGS À CORRIGER DANS LA MÊME PR : tous ceux de la section 3, avec un test par bug quand c'est
testable.

VÉRIFICATION AVANT MERGE
- Tests unitaires + build + captures Playwright à 1920×1080, 1440×900 et 390×844 (prod
  preview), à comparer aux captures du jeu. Mets les captures dans la PR.
```

---

## 3. Analyse de bugs (état actuel, vérifiée sur le code et les données)

| # | Gravité | Bug | Preuve | Correctif proposé |
|---|---|---|---|---|
| B1 | Haute | **Mauvais Digimon ouvert sur les liens hors charte.** `locate()` prend le premier Digimon du même `id`, toutes versions confondues. Or les id sont réutilisés d'un appareil à l'autre, par exemple `gabu` dans dmc-c2, penc-vbuc et pengz-ghidorah, avec des conditions et des sprites différents. | 88 liens externes sur 294 sont ambigus (ex. Millenniumon → `mugendra` existe dans dmc-c5 et penc-memc). | À l'import, résoudre chaque lien vers une `versionId` précise : même appareil d'abord, puis l'indication « from the X Pendulum Color » contenue dans la condition. Stocker `{id, versionId}`. |
| B2 | Haute | **Double navigation sur Enter.** Quand une case a le focus clavier, Enter déclenche le `onClick` du bouton **et** le handler global. La navigation part deux fois et l'historique Esc reçoit deux entrées. | `Database.tsx` l.72 + `MonCard` est un `<button>`. | Ignorer Enter dans le handler global si `e.target` est un bouton, ou retirer le `onClick` clavier. Ajouter un test. |
| B3 | Moyenne | **Clés React en double** : un même Digimon apparaît deux fois dans une liste d'évolutions (deux alternatives Jogress). Résultat : `key={l.id}` en double et une ligne affichée en trop. | 23 listes concernées (ex. penc-nspc `tail`, `angewo`). | Fusionner les doublons à l'import (concaténer les `reqs`). Test « ids uniques par liste ». |
| B4 | Moyenne | **Historique faux hors Digital Monster Color.** `evolutionPath` part de `digimon[0]`, qui n'est pas toujours l'œuf : Xros Wars démarre sur Chibickmon et Shoutmon, Monster Hunter sur « Egg (Phase I) ». Les chartes Pendulum ont plusieurs bébés. | Racines vérifiées dans le dataset. | Prendre comme racines tous les Digimon sans `evolvesFrom` dans la charte, et faire un BFS multi-sources. |
| B5 | Moyenne | **Stades perdus pour Xros Wars et Special** : 61 Digimon sont rangés sous « Digimon », car Humulos n'affiche pas de stade sur ces cartes. | Compteur : xros 23, special 38. | Déduire le stade de la colonne de la charte Humulos (`baby / child / adult…` dans les classes CSS) à l'import. |
| B6 | Moyenne | **Renvoi vers une FAQ qui n'existe pas** : « (See FAQ for details on lower Win Ratios) ». | 648 occurrences. | Supprimer la parenthèse à l'import, ou ajouter une vraie note « Win ratio » dans l'UI. |
| B7 | Moyenne | **Premier chargement lourd** : tout le dataset (564 Ko, 40 Ko gzip) est dans le bundle JS principal (673 Ko), d'où l'avertissement Vite. | `dist/assets/index-*.js` = 673 Ko. | Un JSON par version dans `public/data/`, chargé à la demande, et un index léger embarqué. |
| B8 | Moyenne | **Images non mises en cache** : Vercel sert `/img/*` avec `max-age=0, must-revalidate`, donc une requête de revalidation par sprite à chaque visite. | En-têtes observés en prod. | Ajouter dans `vercel.json` `Cache-Control: public, max-age=31536000, immutable` sur `/img/(.*)`, avec des noms versionnés si les images changent. |
| B9 | Moyenne | **Mobile : impossible de prévisualiser une évolution.** Au tap, `onFocus` puis `onClick` s'enchaînent et la navigation est immédiate. | `MonCard` combine `onFocus` et `onClick`. | 1ᵉʳ tap = aperçu, 2ᵉ tap = navigation (voir prompt). |
| B10 | Basse | **Le panneau change en déplaçant la souris** : le passage sur d'autres cases au survol remplace l'aperçu en cours. | `onMouseEnter` → `setFocus`. | Délai de 120 ms avant de changer le focus au survol, et figer l'aperçu au clic. |
| B11 | Basse | **Formats d'heure mélangés** : « 8:00 PM » côté Digital Monster Color, « 22:00 » côté Pendulum. | 335 au format 24 h, 158 en AM/PM. | Normaliser à l'import sur un seul format. |
| B12 | Basse | **Flèches et Backspace capturés globalement** : la page ne défile plus au clavier, et Backspace fait « retour » même hors de l'écran. | Handler sur `window`. | Ne capturer que si aucun champ ou bouton n'a le focus, et retirer Backspace. |
| B13 | Basse | **URL invalide affichée sans correction** : `#/db/inconnu/x` affiche Ver.1 mais l'URL reste fausse. | `getVersion() ?? DATA.versions[0]`. | Réécrire le hash avec `history.replaceState`. |
| B14 | Basse | **Esc ne marche plus après un rechargement** : l'historique de retour vit en mémoire seulement. | `useState` du trail. | S'appuyer sur `history.back()` du navigateur plutôt que sur un tableau maison. |
| B15 | Basse | **Barres de Power écrasées** sur les appareils à faible puissance : le max est calculé sur tout le dataset. | `MAX_POWER` global. | Calculer le max par série. |
| B16 | Info | **Assets manquants chez Humulos** : œufs Celestial Walker et Astral Sentinel, frame 2 d'Apollomon Whispered. | 3 erreurs 404 à l'import. | Pour les œufs, le premier sprite sert déjà de repli ; il faut seulement le documenter. |
| B17 | Info | **Google Fonts** : dépendance externe, appel réseau tiers (RGPD). | `index.html`. | Polices locales via @fontsource. |
| B18 | Info | **Droits** : les assets sont © Bandai et ont été collectés par Humulos. Le crédit n'apparaît que dans le README. | — | Une ligne de crédit discrète dans l'UI et une demande d'accord à Humulos. |
