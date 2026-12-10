// English texts, keyed by the French text (core/i18n.ts). Area: core
// (core services, shared components, platform and feedback pages)
export const EN: Record<string, string> = {
  // API errors (core/api.service.ts, errorText)
  'le bot ne répond pas': 'the bot is not answering',
  'erreur {status}': 'error {status}',
  'erreur inattendue': 'unexpected error',
  'Commandes indisponibles : le bot ne répond pas.': 'Orders unavailable: the bot is not answering.',
  'Impossible de charger le catalogue : le bot ne répond pas, réessaie dans un moment.':
    'Couldn’t load the catalog: the bot is not answering, try again in a moment.',

  // recipe colors (core/data.service.ts, COLOR_NAMES)
  'pas encore apprenable': 'not learnable yet',
  'orange : un point de métier à coup sûr': 'orange: a sure skill-up',
  'jaune : un point de métier probable': 'yellow: a likely skill-up',
  'vert : un point de métier rare': 'green: a rare skill-up',
  'gris : plus aucun point de métier': 'grey: no more skill-ups',
  'couleur inconnue': 'unknown color',

  // money (gold / silver / copper)
  '{n} po': '{n}g',
  '{n} pa': '{n}s',
  '{n} pc': '{n}c',
  'po': 'gold',
  'a': 'silver',
  'c': 'copper',

  // how a recipe is learned, fallback names
  'butin': 'drop',
  'butin aléatoire': 'world drop',
  'vendeur, stock limité': 'vendor, limited stock',
  'Patron « {name} » · métier {level}': 'Pattern “{name}” · skill {level}',
  'Formateur · métier {level} · {price}': 'Trainer · skill {level} · {price}',
  'Source inconnue · métier ≈ {level}': 'Unknown source · skill ≈ {level}',
  'Formateur · métier {level}': 'Trainer · skill {level}',
  'Objet {id}': 'Item {id}',
  'Recette {id}': 'Recipe {id}',
  'Métier {id}': 'Profession {id}',

  // site themes (core/themes.ts)
  'Rouge sang': 'Blood red',
  'Bordeaux': 'Burgundy',
  'Serpentard': 'Slytherin',
  'Jade': 'Jade',
  'Saphir': 'Sapphire',
  'Nuit': 'Night',
  'Arcane': 'Arcane',
  'Améthyste': 'Amethyst',
  'Acier': 'Steel',
  'Charbon': 'Charcoal',

  // professions (core/themes.ts)
  'Alchimie': 'Alchemy',
  'Forge': 'Blacksmithing',
  'Enchantement': 'Enchanting',
  'Ingénierie': 'Engineering',
  'Travail du cuir': 'Leatherworking',
  'Couture': 'Tailoring',
  'Cuisine': 'Cooking',
  'Secourisme': 'First Aid',
  'Pêche': 'Fishing',
  'Minage': 'Mining',
  'Herboristerie': 'Herbalism',
  'Dépeçage': 'Skinning',

  // classes (shared/ui.ts)
  'Guerrier': 'Warrior',
  'Paladin': 'Paladin',
  'Chasseur': 'Hunter',
  'Voleur': 'Rogue',
  'Prêtre': 'Priest',
  'Chaman': 'Shaman',
  'Mage': 'Mage',
  'Démoniste': 'Warlock',
  'Druide': 'Druid',
  'Aucun composant.': 'No reagents.',

  // common actions
  'Envoi…': 'Sending…',
  'Envoyer': 'Send',
  'Partager': 'Share',
  'Supprimer': 'Delete',
  'Actualiser': 'Refresh',
  'Se déconnecter': 'Log out',

  // feedback window (shared/feedback-dialog.ts)
  'Une idée ? Un souci ?': 'An idea? A problem?',
  'Ton message arrive directement à l’équipe du site.': 'Your message goes straight to the site team.',
  'Ce qui ne marche pas, et ce que tu faisais à ce moment-là': 'What’s not working, and what you were doing at the time',
  'Ce que tu aimerais voir sur le site': 'What you’d like to see on the site',
  '🐞 Bug signalé, merci !': '🐞 Bug reported, thanks!',
  '💡 Suggestion envoyée, merci !': '💡 Suggestion sent, thanks!',

  // server picker (shared/guild-picker.ts)
  'Choisis ton serveur': 'Pick your server',
  'Tu es sur plusieurs serveurs Discord qui utilisent le bot : lequel veux-tu ouvrir ?':
    'You’re on several Discord servers that use the bot: which one do you want to open?',
  'ouvert': 'open',
  'Aucun serveur disponible pour l’instant.': 'No server available for now.',

  // share on Discord (shared/share-button.ts, pages/feedback.ts)
  'Partager cette carte sur Discord': 'Share this card on Discord',
  'Partager sur Discord': 'Share on Discord',
  "Le bot poste un message de remerciement dans le salon choisi : chaque participant y est mentionné avec ce qu'il a déposé.":
    'The bot posts a thank-you message in the chosen channel: each participant is mentioned with what they deposited.',
  "Le bot poste cette carte en image, telle qu'elle est à l'écran, dans le salon choisi, avec les joueurs de la carte mentionnés.":
    'The bot posts this card as a picture, just as it looks on screen, in the chosen channel, with the card’s players mentioned.',
  'Salon': 'Channel',
  'Chargement des salons…': 'Loading channels…',
  'Message (facultatif)': 'Message (optional)',
  'Capture…': 'Capturing…',
  '📤 Message posté sur Discord': '📤 Message posted on Discord',
  '📤 Carte partagée sur Discord': '📤 Card shared on Discord',

  // platform (pages/platform.ts)
  'Choisir un serveur': 'Choose a server',
  'à activer': 'to activate',
  'actifs': 'active',
  'suspendus': 'suspended',
  'membres (actifs)': 'members (active)',
  'À activer ({n})': 'To activate ({n})',
  'Actifs ({n})': 'Active ({n})',
  'Suspendus ({n})': 'Suspended ({n})',
  'Tous ({n})': 'All ({n})',
  '🔎 Rechercher un serveur, un propriétaire, un identifiant…': '🔎 Search a server, an owner, an ID…',
  'Statut': 'Status',
  'Membres': 'Members',
  'Propriétaire': 'Owner',
  'Ajouté': 'Added',
  'Activé': 'Activated',
  'Serveur sans nom': 'Unnamed server',
  'Copier l’identifiant': 'Copy the ID',
  'bot retiré du serveur': 'bot removed from the server',
  'Suspendre': 'Suspend',
  'Réactiver': 'Reactivate',
  'Activer': 'Activate',
  'Aucun serveur ici.': 'No server here.',
  'Activer lance tout pour le serveur (salons, tableaux, commandes) et prévient son propriétaire en privé. Suspendre ne laisse que /setup.':
    'Activate turns everything on for the server (channels, boards, commands) and notifies its owner privately. Suspend leaves only /setup.',
  '⏳ en attente': '⏳ pending',
  '✅ actif': '✅ active',
  '⛔ suspendu': '⛔ suspended',
  'Suspendre {name} ? Le bot n’y fera plus rien jusqu’à une nouvelle activation.':
    'Suspend {name}? The bot won’t do anything there until it’s activated again.',
  '✅ {name} activé, son propriétaire est prévenu': '✅ {name} activated, its owner has been notified',
  '⛔ {name} suspendu': '⛔ {name} suspended',
  'Identifiant copié': 'ID copied',

  // suggestions and bugs received (pages/feedback.ts)
  'Suggestions et bugs': 'Suggestions and bugs',
  'À voir ({n})': 'To review ({n})',
  'Traités ({n})': 'Handled ({n})',
  'Tout ({n})': 'All ({n})',
  'Plus récents': 'Newest',
  'Mieux notés': 'Top rated',
  'Votes sur Discord': 'Votes on Discord',
  'Débat': 'Discussion',
  '↩ À revoir': '↩ Reopen',
  '✓ Traité': '✓ Handled',
  'Rien ici.': 'Nothing here.',
  'Le bot poste ce bug dans le salon choisi, avec {name} mentionné (sans notification), les boutons 👍 / 👎 pour voter et un fil pour en débattre.':
    'The bot posts this bug in the chosen channel, mentioning {name} (without a notification), with 👍 / 👎 buttons to vote and a thread to discuss it.',
  'Le bot poste cette suggestion dans le salon choisi, avec {name} mentionné (sans notification), les boutons 👍 / 👎 pour voter et un fil pour en débattre.':
    'The bot posts this suggestion in the chosen channel, mentioning {name} (without a notification), with 👍 / 👎 buttons to vote and a thread to discuss it.',
  "Déjà partagé 1 fois : les votes s'additionnent.": 'Already shared once: the votes add up.',
  "Déjà partagé {n} fois : les votes s'additionnent.": 'Already shared {n} times: the votes add up.',
  'Supprimer ce message de {name} ?': 'Delete this message from {name}?',
  '📤 Partagé sur Discord': '📤 Shared on Discord',
};
