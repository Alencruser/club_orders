// English texts, keyed by the French text (core/i18n.ts). Area: shell (app.ts, route titles)
export const EN: Record<string, string> = {
  // route titles (app.routes.ts, translated by BrandTitleStrategy)
  'Métiers': 'Professions',
  'Panier': 'Cart',
  'Mes commandes': 'My orders',
  'Atelier': 'Workshop',
  'Banque de guilde': 'Guild bank',
  'Suivi': 'Activity tracker',
  'Hauts faits': 'Achievements',
  'Défis': 'Challenges',
  'Armurerie': 'Armory',
  'Tableau de bord': 'Dashboard',
  'Tableau d’honneur': 'Guild score',
  'Mon compagnon': 'My companion',
  'Importer mon addon': 'Import my addon',
  'Retours': 'Feedback',
  'Plateforme': 'Platform',

  // login errors (?login=…)
  'Ce compte Discord n’est pas membre du serveur du club.': 'This Discord account is not a member of the club’s server.',
  'Connexion annulée.': 'Login cancelled.',
  'La connexion a expiré, recommence.': 'The login expired, please try again.',
  'Discord n’a pas répondu, réessaie.': 'Discord did not answer, please try again.',
  'Aucun de tes serveurs Discord n’utilise encore Guild Club (ou il n’est pas encore activé).':
    'None of your Discord servers uses Guild Club yet (or it is not activated yet).',

  // top bar and menu
  'Menu : artisanat, guilde, perso & fun': 'Menu: crafting, guild, personal & fun',
  'Menu': 'Menu',
  'Une idée ou un problème ? Envoie une suggestion ou signale un bug à l’équipe du site':
    'An idea or a problem? Send a suggestion or report a bug to the site team',
  'Suggestion ou bug': 'Suggestion or bug',
  'Plateforme Guild Club : les serveurs qui ont ajouté le bot, leur activation':
    'Guild Club platform: the servers that added the bot, and their activation',
  'Plateforme Guild Club': 'Guild Club platform',
  'Tableau de bord du bot (visible seulement par vous deux)': 'Bot dashboard (only visible to you two)',
  'Tableau de bord du bot (visible seulement par les admins du serveur)': 'Bot dashboard (only visible to the server’s admins)',
  'Tableau de bord du bot': 'Bot dashboard',
  'Suggestions et bugs reçus (visible seulement par vous deux)': 'Suggestions and bugs received (only visible to you two)',
  'Suggestions et bugs reçus': 'Suggestions and bugs received',
  'Se déconnecter du site': 'Log out of the site',
  'Déconnexion': 'Log out',
  'Fermer le menu': 'Close the menu',
  'Artisanat': 'Crafting',
  'Métiers : les recettes et les artisans de la guilde': 'Professions: the guild’s recipes and crafters',
  'Mes métiers': 'My professions',
  'Mon atelier': 'My workshop',
  'Guilde': 'Guild',
  'Banque': 'Bank',
  'Tableau d’honneur : le score d’entraide de la guilde': 'Guild score: the guild’s helpfulness ranking',
  'Défis de guilde': 'Guild challenges',
  'Perso & fun': 'Personal & fun',
  'Importer mon addon, sans compagnon': 'Import my addon, without the companion',
  'Mon compagnon : jumeler un PC, voir et couper mes appareils': 'My companion: pair a PC, see and cut off my devices',
  'Serveurs Guild Club': 'Guild Club servers',
  'Serveur': 'Server',
  'Ouvert : {name}': 'Open: {name}',
  'Changer de serveur': 'Switch server',

  // pages of the shell
  'Chargement…': 'Loading…',
  'Le comptoir des artisans': 'The crafters’ counter',
  'Commande tes objets aux artisans du club, suis tes commandes et prépare tes composants.':
    'Order your items from the club’s crafters, follow your orders and prepare your reagents.',
  'Commande tes objets aux artisans de ta guilde, suis tes commandes et prépare tes composants.':
    'Order your items from your guild’s crafters, follow your orders and prepare your reagents.',
  'Se connecter avec Discord': 'Log in with Discord',
  'Réservé aux membres d’un serveur Discord qui utilise Guild Club. Le site lit ton pseudo, ton avatar et la liste de tes serveurs, seulement pour te proposer ceux qui l’utilisent.':
    'For members of a Discord server that uses Guild Club. The site reads your name, your avatar and your list of servers, only to offer you the ones that use it.',
  'Le bot ne répond pas': 'The bot is not answering',
  'Réessaie dans un moment.': 'Try again in a moment.',
  'Réessayer': 'Try again',
  'Ouverture des métiers…': 'Opening the professions…',
  '↩ Annuler': '↩ Undo',
  'Annuler': 'Cancel',
  'Fermer': 'Close',
  'Nono en colère': 'Angry Nono',

  // version reminders (Nono)
  'Grrr ! Je ne vois pas tes versions : ton compagnon est trop vieux (ou éteint). Mets-le à jour : menu du compagnon (icône près de l’horloge) > Check for updates !':
    'Grrr! I can’t see your versions: your companion is too old (or turned off). Update it: companion menu (icon near the clock) > Check for updates!',
  'l’addon (v{have} → v{latest}) : mets-le à jour dans l’app CurseForge': 'the addon (v{have} → v{latest}): update it in the CurseForge app',
  'le compagnon ({have} → {latest}) : menu du compagnon > Check for updates': 'the companion ({have} → {latest}): companion menu > Check for updates',
  'Grrr ! T’es pas à jour : {parts} !': 'Grrr! You’re out of date: {parts}!',
};
