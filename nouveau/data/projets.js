/* ==========================================================================
   CONTENU DU PORTFOLIO : le seul fichier à modifier pour ajouter un projet.

   domaines  = les dossiers du bureau (Modélisation 3D, Impression 3D...)
   projets   = les sous-dossiers, chacun avec son image d'aperçu

   Pour ajouter un projet : copier un bloc { id, nom, ... } dans le bon domaine.
   Images : « media/x/photo » veut dire media/x/photo.webp (grande) et media/x/photo_p.webp (petite).
   decor     = les objets du bureau : le texte qui s'affiche quand on passe la souris dessus

   L'« id » sert d'adresse : monsite/#maison ouvre directement ce projet. Ne pas changer un id déjà partagé.

   Blocs possibles dans « page » :
     { modele, depart, haut, sol }         modèle 3D qu'on tourne et qu'on zoome
     { tour, nb, faces }                   pareil, mais avec des images prises tout autour du modèle
     { video, affiche, son, vertical }     vidéo en boucle
     { texte: [..] }  { titre, texte, points, etapes, chiffres }
     { angles: [[image, légende], ..] }    galerie
     { maillage: [[image, légende], ..] }  curseur entre le rendu (image) et le fil de fer (image_fil) ; noms: [a, b] pour comparer autre chose
     { extraits: [[video, titre, phrase], ..] }   { telephone, texte }   { lien: [id, texte] }
   ========================================================================== */
window.PORTFOLIO = {

  identite: {
    nom: "Gabriel Lecerf",
    naissance: "2005-06-12", // l'âge se met à jour tout seul
    accroche: "J'ai {age} ans et je termine ma licence à Laval. Je fais de la 3D, des jeux, des films et des logiciels, avec l'IA.",
    dispo: "Je cherche un stage de 5 semaines en mai et juin 2027, puis un CDD ou un CDI à partir de juillet.",
    email: "gabriel.lecerf1206@gmail.com",
    cv: "media/moi/CV.pdf",
    liens: [["ArtStation", "https://www.artstation.com/gabriel_lecerf"]]
  },

  domaines: [
    /* ================================================================ */
    { id: "3d", nom: "Modélisation 3D", icone: "cube",
      phrase: "Deux maisons, une voiture et trois figurines. Vous pouvez tourner autour, zoomer et afficher le maillage.",
      projets: [
        { id: "maison", nom: "La maison aux volets bleus", image: "media/maison/4_rue_face",
          ligne: "Une maison bretonne en pierre et son jardin, refaits d'après photos.",
          outils: "Blender, Cycles, Claude",
          page: [
            { modele: "media/atelier/maison.glb", depart: -.5 },
            { texte: [
              "Le client voulait reconnaître sa maison. Je suis parti de ses photos et de mesures précises : les lucarnes, la vigne sur la façade, le barbecue, la boîte aux lettres verte, tout est à sa place.",
              "Pour la fabriquer, j'ai relié l'IA à Blender. Elle modifie le modèle directement dans le logiciel. Moi, je compare aux photos, je dis ce qui ne va pas et on recommence jusqu'à ce que ce soit ressemblant.",
              "Le client a changé d'avis plusieurs fois en route, et c'est prévu : une couleur, un meuble de jardin ou la saison se changent sans refaire la maison."],
              chiffres: [["14,82 m", "de façade"], ["7", "vues calées sur ses photos"]] },
            { titre: "Sous tous les angles", angles: [
              ["media/maison/1_facade", "La façade"], ["media/maison/4_rue_face", "Depuis la rue"], ["media/maison/5_rue_droite", "Le portail et le pignon"],
              ["media/maison/7_terrasse", "La terrasse"], ["media/maison/3_pignon", "Le pignon"], ["media/maison/2_arriere", "L'arrière et la véranda"]] },
            { titre: "Le maillage", texte: ["La maison compte 168 000 faces. Les pierres en prennent 100 000 à elles seules, les ardoises 30 000 : tout le reste est très léger.", "La version que vous venez de faire tourner est encore allégée. Elle pèse 2 Mo."],
              maillage: [["media/maison/4_rue_face", "Depuis la rue"], ["media/maison/1_facade", "La façade"], ["media/maison/3_pignon", "Le pignon"], ["media/maison/5_rue_droite", "Le portail"], ["media/maison/2_arriere", "L'arrière"], ["media/maison/7_terrasse", "La terrasse"]] },
            { lien: ["maison-imprimee", "Voir la même maison sortie de l'imprimante 3D"] }
          ] },

        { id: "longere", nom: "La longère aux volets rouges", image: "media/longere/02_facade",
          ligne: "Une longère de 18,6 m avec ses dépendances, refaite d'après 20 photos.",
          outils: "Blender, Cycles, Claude",
          page: [
            { modele: "media/atelier/longere.glb", depart: -.5 },
            { texte: [
              "La maison, les carports, l'appentis, le fournil, les murets, le jardin : tout y est. J'avais 20 photos et une vue aérienne pour travailler.",
              "En cours de route, le client a voulu voir une cuisine derrière la porte. Je l'ai ajoutée. Il peut aussi choisir le temps qu'il fait : novembre sous la pluie ou printemps au soleil.",
              "Comme pour l'autre maison, l'IA travaille dans Blender et je vérifie chaque rendu."],
              chiffres: [["18,6 m", "de long"], ["20", "photos de départ"], ["2", "ambiances"]] },
            { titre: "La visite en vidéo", video: "media/maisons/longere_presentation", affiche: "media/maisons/longere_presentation.jpg" },
            { titre: "Sous tous les angles", angles: [
              ["media/longere/01_cour", "La cour"], ["media/longere/02_facade", "La façade"], ["media/longere/03_jardin", "Le jardin"], ["media/longere/05_pignon", "Le pignon et le carport"],
              ["media/longere/12_aerienne", "Vue du ciel, côté cour"], ["media/longere/13_aerienne_nord", "Vue du ciel, côté nord"], ["media/longere/16_murets2", "Les murets"], ["media/longere/14_zenith", "Le plan vu du dessus"]] },
            { titre: "Le maillage", texte: ["219 000 faces sans compter les arbres, dont 172 000 à quatre côtés. C'est ce qui permet de retoucher un mur ou un volet sans tout casser."],
              maillage: [["media/longere/02_facade", "La façade"], ["media/longere/01_cour", "La cour"], ["media/longere/05_pignon", "Le pignon"], ["media/longere/16_murets2", "Les murets"], ["media/longere/12_aerienne", "Vue du ciel"], ["media/longere/03_jardin", "Le jardin"]] },
            { lien: ["survivants", "Cette maison est aussi le décor de mon mini-film de zombies"] }
          ] },

        { id: "4l", nom: "La Renault 4L de 1968", image: "media/4l/photo",
          ligne: "Une maquette au 1:24, dessinée pour être imprimée.",
          outils: "Blender, Claude, OrcaSlicer",
          page: [
            { modele: "media/atelier/4l_detail.glb", depart: -.7, sol: true },
            { texte: [
              "Je suis parti d'une vieille photo de la vraie voiture. Même rouge, mêmes chromes, même plaque d'immatriculation.",
              "Comme elle devait être imprimée, j'ai renforcé tout ce qui aurait cassé (rétroviseur, pare-chocs, essuie-glaces) et je l'ai découpée pour qu'elle tienne sur le plateau de mon imprimante."],
              chiffres: [["1:24", "soit 15 cm de long"], ["2 versions", "en un bloc ou en kit"]] },
            { titre: "Dans quel ordre je l'ai construite", eclate: "media/4l/eclate/", nb: 120, etapes: [
              ["Les roues", "Jantes, pneus et enjoliveurs. Tout le reste se pose dessus."],
              ["La carrosserie", "Un seul volume, posé sur les roues."],
              ["Les détails", "Vitres, phares, calandre et pare-chocs."],
              ["La couleur", "L'argile grise devient une vraie 4L rouge."]] },
            { titre: "Sous tous les angles", angles: [
              ["media/4l/photo", "Comme sur la photo d'origine"], ["media/4l/profil", "De profil"], ["media/4l/trois_quarts_arriere", "L'arrière"], ["media/4l/calandre", "La calandre et la plaque"],
              ["media/4l/plongee", "Vue du dessus"], ["media/4l/FILAMENT_sur_socle", "Sur son socle"], ["media/4l/FILAMENT_KIT_eclate", "La version en kit"], ["media/4l/aspect_brut_impression", "Avant la couleur"]] },
            { titre: "Le maillage", texte: ["Pour l'imprimante, la 4L fait 1,2 million de faces, parce que chaque détail est sculpté dans la forme.", "Pour l'écran, je l'ai refaite avec 59 000 faces, toutes à quatre côtés. Les petits détails sont passés dans les textures. C'est cette version que vous faites tourner en haut de la page."],
              maillage: [["media/4l/photo", "L'avant"], ["media/4l/profil", "De profil"], ["media/4l/trois_quarts_arriere", "L'arrière"], ["media/4l/plongee", "Vue du dessus"], ["media/4l/calandre", "La calandre"]] },
            { lien: ["4l-imprimee", "Voir la 4L imprimée"] }
          ] },

        { id: "spiderman", nom: "Les figurines Spider-Man", image: "media/acrobates/duo",
          ligne: "Deux Spider-Man qui s'accrochent sous une étagère.",
          outils: "Blender, Claude",
          page: [
            { modele: "media/atelier/acrobate.glb", depart: 0, haut: 0, choix: [["La première", "media/atelier/acrobate.glb"], ["La seconde", "media/atelier/chibi.glb"]] },
            { texte: [
              "Je suis un grand fan de Spider-Man, alors je me suis fait mes propres figurines.",
              "La première pend la tête en bas et tient sa toile à deux mains. Elle est en trois pièces : le support, la toile et la figurine de 16 cm.",
              "La seconde a une grosse tête et ne se tient que d'une main. Son support se serre avec une vis, pour aller sur des étagères plus ou moins épaisses.",
              "Avant de les imprimer, je voulais être sûr qu'elles tiennent. J'ai donc simulé le poids et le balancement de la première dans Blender.",
              "Ce sont des modèles de fan. L'impression, c'est la prochaine étape."] },
            { titre: "Le test du balancement", video: "media/acrobates/balancement", affiche: "media/acrobates/balancement.webp" },
            { titre: "Sous tous les angles", angles: [
              ["media/acrobates/a_ensemble", "La première, sous son étagère"], ["media/acrobates/a_face", "De face"], ["media/acrobates/a_mains", "Les deux mains sur la toile"], ["media/acrobates/a_support_dessous", "Le support"],
              ["media/acrobates/c_ensemble", "La seconde, sous son étagère"], ["media/acrobates/c_trois_quarts_d", "De trois quarts"], ["media/acrobates/c_visage", "Le masque"], ["media/acrobates/c_baskets", "Les baskets"], ["media/acrobates/c_serrage", "La vis de serrage"]] },
            { titre: "Le maillage", texte: ["Un modèle d'impression est très lourd : 366 000 faces pour la première, 318 000 pour la seconde. Impossible à afficher proprement sur un téléphone.", "J'en ai fait des versions de jeu vidéo : 12 000 et 11 500 faces pour les figurines, le double avec la toile et le support. Les détails sont passés dans les textures, et à l'œil on ne voit presque pas la différence."],
              maillage: [["media/acrobates/a2", "La première"], ["media/acrobates/a1", "La première, en entier"], ["media/acrobates/a3", "La première, de dos"], ["media/acrobates/c2", "La seconde"], ["media/acrobates/c1", "La seconde, en entier"], ["media/acrobates/c3", "La seconde, de dos"]] }
          ] },

        { id: "luffy", nom: "La figurine de Luffy", image: "media/luffy/trois_quarts",
          ligne: "Un personnage de jeu vidéo transformé en figurine à imprimer.",
          outils: "Blender, Claude, imprimante à filament",
          page: [
            { tour: "media/luffy/tour/", nb: 72, faces: 5997 },
            { texte: [
              "Je suis un grand fan de One Piece. Pour cette figurine, je suis parti du modèle d'un jeu One Piece sorti sur Wii : le personnage de base n'est donc pas de moi. Mon travail, c'est d'en avoir fait un objet qu'on peut imprimer.",
              "Je l'ai mis en pose, la main sur le chapeau, et je l'ai posé sur un socle. Ensuite il a fallu tout refermer en une seule pièce, parce qu'un personnage de jeu est plein de trous qu'on ne voit pas à l'écran.",
              "Les parties trop fines, comme la lame ou les cordons, ont été épaissies pour ne pas casser. Il reste à l'imprimer."],
              chiffres: [["15 cm", "de haut"], ["1,2 mm", "d'épaisseur, au plus fin"]] },
            { titre: "Sous tous les angles", angles: [
              ["media/luffy/trois_quarts", "De trois quarts"], ["media/luffy/profil", "De profil"], ["media/luffy/dos", "Le sac et le couteau"], ["media/luffy/haut", "Vu d'en haut"], ["media/luffy/chapeau", "La main sur le chapeau"], ["media/luffy/ceinture", "La ceinture et les cordons"]] },
            { titre: "Le maillage", texte: ["Au départ, il fait 6 000 faces avec son socle. C'est très peu : un jeu Wii devait afficher tout un décor en même temps.", "La version à imprimer en compte 500 000, parce qu'elle doit être pleine et bien lisse."],
              maillage: [["media/luffy/m1", "De trois quarts"], ["media/luffy/m2", "Le buste"], ["media/luffy/m3", "De dos"]] }
          ] }
      ] },

    /* ================================================================ */
    { id: "impression", nom: "Impression 3D", icone: "imprimante",
      phrase: "Les modèles qui sont devenus de vrais objets, photographiés une fois sortis de l'imprimante.",
      projets: [
        { id: "maison-imprimee", nom: "La maison en maquette", image: "media/impression/maison_1",
          ligne: "La maison aux volets bleus, posée sur son socle gravé.",
          outils: "Blender, imprimante à filament",
          page: [
            { angles: [["media/impression/maison_1", "La façade et le socle gravé"], ["media/impression/maison_2", "L'arrière : la véranda et l'extension"], ["media/impression/maison_3", "Le pignon et les lucarnes"]], grand: true },
            { texte: [
              "À cette taille, un détail trop fin casse ou disparaît. Je n'ai donc pas simplement réduit la maison : j'ai refait un modèle pour l'impression, avec des murs, des tuiles et des lettres plus épais.",
              "On retrouve quand même les pierres une par une, les fenêtres arrondies, la véranda et la cour pavée."],
              chiffres: [["17,6 × 16,1 cm", "le socle"], ["9,4 cm", "de haut"]] },
            { lien: ["maison", "Voir le modèle 3D réaliste"] }
          ] },
        { id: "4l-imprimee", nom: "La 4L imprimée", image: "media/impression/4l_1",
          ligne: "15 cm de long, et la plaque reste lisible.",
          outils: "Blender, OrcaSlicer, imprimante à filament",
          page: [
            { angles: [["media/impression/4l_1", "L'avant"], ["media/impression/4l_2", "De profil"], ["media/impression/4l_3", "L'arrière"], ["media/impression/4l_4", "La calandre et la plaque"]], grand: true },
            { texte: [
              "La voiture est posée sur un socle gravé « Renault 4L ». La calandre, le rétroviseur, les enjoliveurs et la plaque sont bien sortis, alors qu'ils font parfois moins d'un millimètre.",
              "Il existe deux versions : un seul bloc, ou un kit avec la carrosserie, les quatre roues et le socle à assembler."] },
            { lien: ["4l", "Voir le modèle 3D"] }
          ] }
      ] },

    /* ================================================================ */
    { id: "jeux", nom: "Jeux vidéo", icone: "manette",
      phrase: "Deux jeux faits avec Unity : un jeu de boxe et un jeu à deux.",
      projets: [
        { id: "jeu", nom: "The Last Fight", image: "media/lastfight/coup",
          ligne: "8,2 milliards d'humains, un tournoi, un seul survivant.",
          outils: "Unity 6, C#, Claude",
          page: [
            { video: "media/33fight/trailer", affiche: "media/33fight/combat.jpg", son: true },
            { texte: [
              "Un jeu de boxe à la première personne, pas très sérieux. Vous affrontez 33 adversaires tirés au hasard, du bébé au boss, jusqu'à être le dernier humain debout.",
              "C'est mon idée de jeu, et avec l'IA j'ai pu le faire pour de vrai.",
              "Je m'occupe du jeu lui-même : les règles, l'équilibrage, l'ambiance, les tests. L'IA écrit le code, et je garde ce qui est amusant.",
              "Le jeu est en voie de commercialisation."],
              chiffres: [["33", "combats"], ["6", "arènes"], ["2", "langues, français et anglais"]] },
            { titre: "Comment on joue", points: [
              ["Se battre", "Parer, esquiver, riposter au bon moment, placer l'uppercut."],
              ["Choisir sa route", "Entre deux combats, une carte : un soin, une pharmacie, un événement ou un boss."],
              ["Se renforcer", "Des cartes de bonus, des objets, et des blessures qui restent si on se fait trop toucher."],
              ["Jouer à deux", "Sur le même écran ou en ligne, en 1 contre 1."]] },
            { titre: "Dans le jeu", angles: [
              ["media/lastfight/arene_champs", "L'arène des champs"], ["media/lastfight/coup", "Un direct du droit"], ["media/lastfight/versus_trait", "Avant chaque combat"], ["media/lastfight/carte_trait", "La carte du tournoi"],
              ["media/lastfight/arene_rue", "La nuit, en ville"], ["media/lastfight/local_arene_salle", "À deux sur le même écran"], ["media/lastfight/shop_gants", "La boutique"], ["media/lastfight/fin_4_spirale_tard", "La scène de fin"]] }
          ] },
        { id: "etiquettes", nom: "Opération Étiquettes", image: "media/etiquettes/seche",
          ligne: "Un jeu à deux : décollez les prix des cadeaux avant que les invités arrivent.",
          outils: "Unity 6, C#, Claude",
          page: [
            { video: "media/etiquettes/extrait", affiche: "media/etiquettes/seche.webp" },
            { texte: [
              "Deux joueurs, deux PC. L'un donne les cadeaux, l'autre arrache les étiquettes. Ça paraît simple, sauf qu'il faut le faire dans un van qui roule, sur un trampoline ou en pleine coupure de courant.",
              "Ma première version était trop compliquée. Je l'ai fait essayer, et ce qui faisait rire tout le monde, c'était juste de décoller. J'ai tout refait autour de ça, avec une règle : une seule chose à faire à la fois.",
              "Le jeu est encore en chantier."],
              chiffres: [["2", "joueurs en réseau"], ["6", "mini-jeux"]] },
            { titre: "Les mini-jeux", extraits: [
              ["media/etiquettes/van", "Le van", "Le conducteur évite les bosses. Une secousse, et l'étiquette se déchire."],
              ["media/etiquettes/seche", "Le sèche-cheveux", "L'un chauffe la colle pendant que l'autre tire. Trop chaud, le cadeau prend feu."],
              ["media/etiquettes/trampoline", "Le trampoline", "Il faut lancer le cadeau quand l'autre est tout en haut."],
              ["media/etiquettes/noir", "Dans le noir", "Une lampe à manivelle à recharger, et le prénom à ne pas arracher."],
              ["media/etiquettes/couche", "La couche", "Changer le bébé entre deux cadeaux."],
              ["media/etiquettes/deballer", "Déballer, remballer", "Ouvrir le paquet, enlever les prix, refaire l'emballage."]] }
          ] }
      ] },

    /* ================================================================ */
    { id: "logiciels", nom: "Logiciels", icone: "logiciel",
      phrase: "Un logiciel pour PC et deux applis que j'utilise sur mon téléphone.",
      projets: [
        { id: "vehicules", nom: "Atelier Véhicules", image: "media/vehicules/2cv",
          ligne: "Inventer une voiture qui n'existe pas, puis l'imprimer.",
          outils: "C#, JavaScript, Python, Blender, Gemini, Claude",
          page: [
            { modele: "media/atelier/2cv.glb", depart: .7, sol: true, choix: [["La 2CV coupé", "media/atelier/2cv.glb"], ["Le roadster", "media/atelier/roadster.glb"]] },
            { texte: [
              "J'ai créé ce logiciel pour un passionné de véhicules anciens qui ne connaît rien à la 3D. Il imagine sa voiture, par exemple une 2CV coupé avec les phares d'une 4L, et il repart avec les fichiers de la maquette à imprimer.",
              "Son premier essai sans mon aide m'a beaucoup appris : il s'est perdu d'un site à l'autre, et le modèle ne ressemblait pas assez à l'image. J'ai donc revu le logiciel en profondeur. Il demande désormais un seul geste à la fois, à cocher, et précise toujours où il se fait : dans l'atelier, chez Gemini ou chez Claude.",
              "Surtout, l'IA voit maintenant ce qu'elle fabrique. Le logiciel pose le contour du modèle sur l'image de départ et mesure les écarts. On redonne cette comparaison à Claude, qui se corrige, et on recommence jusqu'à ce que la ressemblance soit bonne.",
              "Avant l'impression, le logiciel contrôle aussi la maquette : pièces bien fermées, parties trop fines, place sur le plateau."],
              chiffres: [["5 essais", "pour cette 2CV"], ["0,6 cm", "d'écart moyen entre cette 2CV et son image, à l'échelle de la vraie voiture"], ["2 min", "environ pour fabriquer la maquette"], ["10 à 21 cm", "de long, au choix"]] },
            { titre: "De l'image au modèle", noms: ["Image de départ", "Modèle"], maillage: [["media/vehicules/avant", "De trois quarts avant"], ["media/vehicules/arriere", "De trois quarts arrière"]] },
            { titre: "Les cinq étapes", etapes: [
              ["Idée", "On part d'un véhicule, on choisit ce que l'on change, la couleur et les jantes. En panne d'idée, un bouton en propose une."],
              ["Images", "Le logiciel écrit la demande pour Gemini : dessiner la voiture de face, de dos, de profil, de trois quarts et de dessus."],
              ["Claude", "Claude décrit la voiture à Blender, le logiciel fait un essai et montre ce qu'il faut corriger."],
              ["Résultat", "La maquette tourne à côté de l'image de départ. On coche ce qui ne va pas pour demander une retouche."],
              ["Imprimer", "Les gestes devant la machine, les réglages, la quantité de fil et la palette de peinture."]] },
            { titre: "Le logiciel en images", angles: [
              ["media/vehicules/idee", "On décrit sa voiture"], ["media/vehicules/essais", "L'essai à côté de l'image"], ["media/vehicules/contours", "Le contour du modèle, en rose, posé sur l'image"], ["media/vehicules/resultat", "Le modèle terminé"], ["media/vehicules/imprimer", "Le guide d'impression"], ["media/vehicules/2cv_arriere", "La photo de l'arrière, faite par le logiciel"]] }
          ] },
        { id: "echecs", nom: "Revanche, l'appli d'échecs", image: "media/echecs/apercu",
          ligne: "Elle reprend mes parties et me montre où je me suis trompé.",
          outils: "JavaScript, Stockfish 19, Claude",
          page: [
            { telephone: "media/echecs/analyse", affiche: "media/echecs/4_coup.webp", texte: [
              "J'ai fait cette appli pour apprendre de mes erreurs aux échecs. Elle est sur mon téléphone.",
              "Je joue contre un bot, il y en a dix, de 400 à 2 000 Elo. Ensuite, l'appli reprend la partie coup par coup. Si je me trompe, elle note l'erreur et dessine une flèche vers le coup qu'il fallait jouer.",
              "Je peux aussi chercher la bonne réponse moi-même avant de la voir, ou coller une partie jouée ailleurs.",
              "Les calculs viennent de Stockfish, un moteur d'échecs libre. Sur la vidéo, l'appli analyse une partie célèbre de Paul Morphy."] },
            { titre: "Les écrans", angles: [
              ["media/echecs/0_depart", "Les dix bots, du plus facile au plus fort"], ["media/echecs/1_bots", "Chaque bot a ses ouvertures"], ["media/echecs/faute1", "Une erreur, et le coup qu'il fallait jouer"], ["media/echecs/6_bilan", "Le bilan de la partie"]], portrait: true }
          ] },
        { id: "cube", nom: "Déclic, l'appli Rubik's Cube", image: "media/cube/apercu",
          ligne: "On filme son cube, elle montre la solution en 3D.",
          outils: "JavaScript, three.js, Claude",
          page: [
            { telephone: "media/cube/solution", affiche: "media/cube/3_solution.webp", texte: [
              "Je filme les six faces de mon cube avec le téléphone. L'appli reconnaît les couleurs, puis me montre la solution en 3D, un mouvement après l'autre.",
              "Le but n'est pas de tricher, c'est d'apprendre. Chaque étape porte un nom, explique ce qu'on cherche à faire et donne la formule. On choisit sa méthode : CFOP simplifié, CFOP avancé, Roux ou ZZ.",
              "Il y a aussi un chrono avec mes moyennes, et un manuel avec toutes les formules à retenir."] },
            { titre: "Les écrans", angles: [
              ["media/cube/1_resoudre", "Filmer son cube et choisir sa méthode"], ["media/cube/4_manuel", "Le manuel, étape par étape"], ["media/cube/7_formules", "Les formules de la face jaune"], ["media/cube/5_chrono", "Le chrono et le mélange"]], portrait: true }
          ] }
      ] },

    /* ================================================================ */
    { id: "animation", nom: "Animation", icone: "clap",
      phrase: "Un mini-film de zombies et des séries de foot pour TikTok et YouTube Shorts.",
      projets: [
        { id: "survivants", nom: "Les derniers survivants", image: "media/film/s46",
          ligne: "Un mini-film de zombies de 96 secondes, tout en 3D.",
          outils: "Blender, Cycles, Claude",
          page: [
            { video: "media/film/survivants", affiche: "media/film/s46.webp", son: true, note: "Mettez le son. Ambiance sombre, avec un peu de sang." },
            { texte: [
              "Un petit groupe se cache dans une maison à la campagne, et l'un d'eux doit sortir. J'ai écrit l'histoire, puis je l'ai montée comme une bande-annonce.",
              "La maison, c'est la longère aux volets rouges. Je l'ai vieillie, et j'ai laissé l'herbe et le brouillard prendre le dessus.",
              "Pour ce film, plusieurs IA travaillaient en même temps, chacune avec sa tâche : le terrain, la lumière, les animations. Je décidais de l'histoire et du style, et ce qui ne me plaisait pas était refait."],
              chiffres: [["96 s", "de film"], ["1080p", "rendu sous Blender"]] },
            { titre: "Quelques plans", angles: [
              ["media/film/s4", "À l'abri, autour du feu"], ["media/film/s21", "La longère, des années plus tard"], ["media/film/s46", "Dans les hautes herbes"], ["media/film/s42", "Le personnage principal"], ["media/film/s75", "La maison vue du ciel"]] },
            { lien: ["longere", "Voir la maison qui a servi de décor"] }
          ] },
        { id: "films", nom: "Les séries de foot", image: "media/foot/apercu",
          ligne: "Des épisodes courts où le public choisit la suite.",
          outils: "Blender, Python, Claude, voix de synthèse",
          page: [
            { cote: "media/foot/la_remontada_ep01", affiche: "media/foot/la_remontada_ep01.jpg", son: true, legende: "La Remontada, épisode 1", texte: [
              "Quatre séries verticales pour TikTok et YouTube Shorts. Chaque épisode s'arrête sur un choix : je centre ou je dribble ? Les gens répondent 1 ou 2 en commentaire, et l'épisode suivant montre ce qui se passe.",
              "Chaque épisode a fait entre 1 000 et 3 000 vues sur YouTube Shorts."],
              chiffres: [["4", "séries"], ["17", "épisodes"], ["30 à 60 s", "par épisode"]] },
            { titre: "Comment je fais un épisode", etapes: [
              ["J'écris le scénario", "Quelques lignes : les joueurs, l'enjeu, et le choix de la fin."],
              ["L'IA développe", "Elle en fait une histoire complète et la découpe en plans, avec une seule idée par plan."],
              ["Blender tourne", "Reliée à Blender, elle place le stade, les joueurs, les animations et les caméras."],
              ["On ajoute le son", "La voix, les sous-titres mot à mot, les bruitages et la musique."],
              ["Je corrige", "Je regarde l'épisode, je note tout ce qui cloche (un geste trop lent, un ballon mal placé) et on refait."]] },
            { titre: "Un extrait de chaque série", extraits: [
              ["media/foot/x_demi", "La Demi-Finale", ""], ["media/foot/x_remontada", "La Remontada", ""], ["media/foot/x_remplacant", "Le Remplaçant", ""], ["media/foot/x_vision", "La Vision", ""]], vertical: true }
          ] }
      ] },

    /* ================================================================ */
    { id: "automatisation", nom: "Automatisation", icone: "auto",
      phrase: "Un système qui fabrique une vidéo tout seul après chaque match.",
      projets: [
        { id: "auto", nom: "Barça Debrief", image: "media/barca/apercu",
          ligne: "8 minutes après la fin du match, la vidéo est prête.",
          outils: "n8n, Node.js, Puppeteer, ffmpeg, Docker, Claude",
          page: [
            { cote: "media/barca/debrief_boucle", affiche: "media/barca/debrief_boucle.jpg", legende: "Une vidéo sortie du système", texte: [
              "Après un match, le premier qui publie prend les vues. J'ai donc construit un système qui prépare la publication à ma place : il voit que le match est fini, récupère les statistiques, écrit le texte et monte la vidéo.",
              "Je garde la main sur la fin. La vidéo m'arrive sur Discord avec trois boutons : publier, refuser ou refaire. Rien ne part sans mon accord."],
              chiffres: [["8 min", "au plus après le coup de sifflet"], ["31", "étapes automatiques"], ["20 s", "de vidéo"]] },
            { titre: "Du coup de sifflet à la publication", etapes: [
              ["Le match se termine", "n8n regarde toutes les 2 minutes si c'est fini."],
              ["Les chiffres arrivent", "Score, buts, statistiques et notes des joueurs, par API-Football."],
              ["Claude écrit", "Le titre, la légende et une question pour lancer le débat."],
              ["La vidéo se monte", "Une animation est filmée image par image, puis assemblée."],
              ["Je valide", "Sur Discord, d'un clic."],
              ["Ça part", "Sur X et TikTok en même temps."]] }
          ] }
      ] }
  ],

  /* ===================================================================== */
  moi: {
    photo: "media/moi/photo.jpg",
    texte: [
      "J'ai {age} ans. Je suis en dernière année de licence Information-Communication à l'UCO Laval, spécialité jeux vidéo et médias interactifs. Diplôme prévu fin mai 2027.",
      "Je me suis tourné vers l'IA en voyant mon secteur évoluer : je voulais faire partie des premiers à bien la maîtriser. En quelques mois, elle m'a permis de réaliser des projets que je n'aurais pas su faire seul.",
      "Pour créer mes projets, je m'organise toujours de la même façon. Je pars d'une idée que je peaufine au maximum, puis je découpe le travail en plusieurs étapes et j'en confie certaines à l'IA. Je vérifie ensuite chaque rendu, je refuse ce qui ne me convient pas et je le fais modifier jusqu'à obtenir le bon résultat.",
      "Je m'intéresse à énormément de domaines, mais je reste avant tout passionné par les sciences, les nouvelles technologies, le foot et la boxe."
    ],
    methode: [
      ["Je cadre", "Je transforme une idée de départ en objectif précis, avec des références à l'appui."],
      ["Je découpe", "J'avance par petites étapes, et je ne passe à la suivante que lorsque la précédente est réussie."],
      ["Je vérifie", "J'examine chaque rendu, je teste les jeux et j'essaie les applications sur un vrai téléphone."],
      ["Je livre", "Je rends des fichiers propres, faciles à reprendre et à modifier par la suite."]
    ],
    etudes: [
      ["2023 à 2027", "Licence Information-Communication, jeux vidéo et médias interactifs", "UCO Laval"],
      ["2023", "Baccalauréat STI2D", "Saint-Malo"]
    ],
    experiences: [
      ["Juin 2026", "Stage : modélisation 3D et textures", "Grottes de Saulges, en Mayenne. 5 semaines à modéliser des objets et à créer leurs textures."],
      ["2024 à 2026", "Agent d'inspection sanitaire en abattoir", "DDPP 35, 10 mois en contrat. Contrôle des viandes sur chaîne, règles d'hygiène strictes, équipe multilingue."],
      ["Été 2023", "Assistant administratif", "Eguimos, cabinet de géomètres à Combourg. Classement et saisie des archives."],
      ["Été 2022", "Agent hôtelier", "EHPAD Les Chênes, à Plélan-le-Petit. Repas des résidents, hygiène, aide au quotidien."]
    ],
    competences: ["Claude Code et IA générative", "Blender", "Unity", "n8n", "3ds Max", "Substance Painter", "Photoshop", "Impression 3D"],
    langues: ["Français, langue maternelle", "Anglais B2", "Espagnol A2"]
  },

  /* ===================================================================== */
  // Les objets du bureau. « objet » = son nom dans le décor (voir assets/decor.js), « lien » = la page qui s'ouvre au clic.
  decor: [
    { objet: "maison", titre: "La maison aux volets bleus", texte: "Je l'ai refaite en 3D d'après des photos, puis je l'ai imprimée.", lien: "maison-imprimee", voir: "Cliquez pour voir les photos" },
    { objet: "gants", titre: "La boxe et le MMA", texte: "J'adore les sports de combat. J'en ai même fait un jeu vidéo.", lien: "jeu", voir: "Cliquez pour voir le jeu" },
    { objet: "ballon", titre: "Le Barça", texte: "Je suis fan du Barça. J'ai créé un système qui prépare une vidéo après chaque match.", lien: "auto" },
    { objet: "voiture", titre: "La Renault 4L", texte: "Je l'ai dessinée pour qu'elle passe dans mon imprimante 3D.", lien: "4l-imprimee", voir: "Cliquez pour voir les photos" },
    { objet: "longere", titre: "La longère aux volets rouges", texte: "Je l'ai refaite en 3D à partir de 20 photos.", lien: "longere" },
    { objet: "luffy", titre: "One Piece", texte: "Je suis un grand fan de One Piece, alors j'ai transformé Luffy en figurine.", lien: "luffy", voir: "Cliquez pour voir la figurine" },
    { objet: "spiderman", titre: "Spider-Man", texte: "Je suis un grand fan de Spider-Man. J'ai fait cette figurine pour l'accrocher sous une étagère.", lien: "spiderman", voir: "Cliquez pour voir les figurines" },
    { objet: "cube", titre: "Le Rubik's Cube", texte: "Je sais résoudre plusieurs sortes de cubes, et je m'entraîne pour le faire en moins de temps possible.", lien: "cube", voir: "Cliquez pour voir mon appli" },
    { objet: "echecs", titre: "Les échecs", texte: "J'aime jouer aux échecs. J'ai fait une appli pour apprendre de mes erreurs.", lien: "echecs", voir: "Cliquez pour voir mon appli" },
    { objet: "clap", titre: "Mon mini-film de zombies", texte: "96 secondes de film, tout en 3D.", lien: "survivants", voir: "Cliquez pour voir le film" }
  ],


  // anciennes adresses déjà partagées -> page d'aujourd'hui
  anciennes: { acrobates: "spiderman", combat: "jeu", captures: "jeu", bornes: "vehicules", methode: "films", chaine: "auto", travail: "moi", parcours: "moi" }
};
