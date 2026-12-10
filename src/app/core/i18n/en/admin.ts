// English texts, keyed by the French text (core/i18n.ts). Area: admin
// (admin.ts, admin-settings.ts, admin-bank.ts, admin-data.ts). Shared keys like 'Enregistrer', 'Partager',
// 'Salon', 'Actualiser', 'Copier', 'Nom', 'Membre', 'Personne', 'compagnon' live in the other area files.
export const EN: Record<string, string> = {
  // 🌐 bot language (admin-settings.ts, AdminLangComponent)
  'Langue du bot': 'Bot language',
  'La langue des messages du bot sur Discord (salons, messages privés, commandes). Le site, lui, suit chaque joueur : bouton FR / EN en haut.':
    'The language of the bot’s messages on Discord (channels, DMs, commands). The website follows each player instead: FR / EN button at the top.',
  'Automatique (langue du serveur Discord)': 'Automatic (the Discord server’s language)',
  '✅ Langue du bot enregistrée.': '✅ Bot language saved.',

  // admin.ts: menus and tabs (help ❓)
  '🏠 Vue d’ensemble': '🏠 Overview',
  '🛰️ État': '🛰️ Status',
  'La santé du bot : s’il tourne, ce qui est à régler, ce qui est en attente, et le journal de qui a fait quoi sur cette page. À regarder en premier.':
    'The bot’s health: whether it’s running, what needs fixing, what’s pending, and the log of who did what on this page. Look here first.',
  '🚨 Anomalies': '🚨 Anomalies',
  'Les erreurs rencontrées par le bot. 🔴 : à régler vite ; 🟠 : à surveiller. Quand c’est réglé, marque-la comme résolue.':
    'The errors the bot ran into. 🔴: fix quickly; 🟠: keep an eye on it. Once it’s fixed, mark it as resolved.',
  '📦 Versions': '📦 Versions',
  'Qui a l’addon et le compagnon à jour. Coche ceux qui sont en retard pour les relancer sur Discord, gentiment ou en les taquinant.':
    'Who has the addon and the companion up to date. Tick the ones who are behind to remind them on Discord, kindly or with some teasing.',
  '👥 Joueurs': '👥 Players',
  '📇 Annuaire': '📇 Directory',
  'Les joueurs, leur battletag et leurs persos. Relie un perso à son joueur, délie un perso qui n’est pas à lui, mets à la corbeille un perso supprimé en jeu (on peut toujours le rétablir), repère les persos 💤 inactifs.':
    'The players, their battletag and their characters. Link a character to its player, unlink a character that isn’t theirs, move a character deleted in game to the trash (it can always be restored), spot 💤 inactive characters.',
  '🔗 Jumelage': '🔗 Pairing',
  'Qui a jumelé son compagnon (son PC envoie à son nom) et qui ne l’a pas encore fait. Coupe le code de guilde partagé quand tout le monde est jumelé, ou coupe le PC d’un membre (perdu, prêté).':
    'Who has paired their companion (their PC sends under their name) and who hasn’t yet. Turn off the shared guild code once everyone is paired, or cut off a member’s PC (lost, lent).',
  '🚶 Suivi': '🚶 Follow',
  'Le temps passé à suivre un guildeux en /follow, session par session. Ignore une session anormale (AFK) pour qu’elle ne compte plus, ou supprime-la.':
    'Time spent following a guildmate with /follow, session by session. Ignore an abnormal session (AFK) so it no longer counts, or delete it.',
  '💰 Guilde': '💰 Guild',
  '🏦 Banque': '🏦 Bank',
  'L’objectif de la barre de la banque (nom et montant) et la liste « Jamais donné » : depuis combien de jours, et qui ne doit pas y apparaître.':
    'The bank bar’s goal (name and amount) and the “Never gave” list: over how many days, and who must not appear on it.',
  '🏅 Score': '🏅 Score',
  'Le score d’entraide (les joueurs le voient sur la page 🎖️ Tableau d’honneur, sans les rôles) : dons d’objets pondérés par l’effort (niveau de l’objet ÷ niveau du donneur), or à la banque selon la tranche de niveau, fabrications. Clique un membre pour voir le détail du calcul, et règle la pondération en bas.':
    'The helpfulness score (players see it on the 🎖️ Guild score page, without the roles): item gifts weighted by effort (item level ÷ giver’s level), gold given to the bank by level bracket, crafts. Click a member to see how it’s calculated, and adjust the weighting at the bottom.',
  '🏆 Paliers': '🏆 Milestones',
  'Ajoute un haut fait sur ce que le bot mesure déjà (ex. un dépôt de 10 po). Ceux qui l’ont déjà le débloquent tout de suite, dans une seule annonce.':
    'Add an achievement based on something the bot already tracks (e.g. a 10 g deposit). Those who already qualify unlock it right away, in a single announcement.',
  '⚙️ Configuration': '⚙️ Configuration',
  '🔗 Salons': '🔗 Channels',
  'Dans quel salon Discord le bot poste chaque chose : morts, level-ups, banque, classement… Choisis un salon et enregistre.':
    'Which Discord channel the bot posts each thing in: deaths, level-ups, bank, ranking… Pick a channel and save.',
  '⚙️ Réglages': '⚙️ Settings',
  'Les réglages du bot : la carte des battletags, les versions minimales de l’addon et du compagnon, les activités, les messages automatiques des espions.':
    'The bot’s settings: the battletag board, the minimum addon and companion versions, activities, the spies’ automatic messages.',
  '🛠️ Outils': '🛠️ Tools',
  'Les outils techniques : filtres du compagnon, tableau des métiers, mise à jour des recettes, tests des salons. À toucher si quelque chose ne marche plus.':
    'The technical tools: companion filters, professions board, recipe update, channel tests. Use them if something stops working.',
  '🗂️ Données': '🗂️ Data',
  'Les données brutes qui n’ont pas d’autre onglet : classement, activités en cours, métiers, commandes. Supprime des lignes, ou remets les niveaux et le classement à zéro.':
    'The raw data that has no other tab: ranking, ongoing activities, professions, orders. Delete rows, or reset levels and the ranking.',

  // admin.ts: page head
  'Lecture…': 'Loading…',
  'Masquer l’aide': 'Hide help',
  'À quoi sert cet onglet ?': 'What is this tab for?',
  'Mis à jour à': 'Updated at',
  'actualisé toutes les minutes. Le tableau de bord Discord (#bot-admin) reste à jour lui aussi.':
    'refreshed every minute. The Discord dashboard (#bot-admin) stays up to date too.',

  // admin.ts: 🛰️ Status
  'À régler': 'To fix',
  'Rien à signaler': 'All clear',
  'Le bot': 'The bot',
  'Version': 'Version',
  'inconnue (git absent ?)': 'unknown (git missing?)',
  'Démarré': 'Started',
  'depuis {ago}': '{ago}',
  'Mémoire': 'Memory',
  '{n} Mo': '{n} MB',
  'Compagnons': 'Companions',
  'SHAMEWALL_PORT manquant dans .env': 'SHAMEWALL_PORT missing from .env',
  "à l'écoute": 'listening',
  "pas à l'écoute sur le port {port}": 'not listening on port {port}',
  'Adresse': 'Address',
  'SHAMEWALL_PUBLIC_URL manquant': 'SHAMEWALL_PUBLIC_URL missing',
  'Clé': 'Key',
  '✅ définie': '✅ set',
  '❌ aucune': '❌ none',
  'Filtres': 'Filters',
  'guilde {name}': 'guild {name}',
  'toutes les guildes': 'all guilds',
  'royaumes {name}…': 'realms {name}…',
  'tous les royaumes': 'all realms',
  'En jeu :': 'In game:',
  'ce code': 'this code',
  "Ne le partage qu'avec les membres.": 'Only share it with members.',
  'Masquer le code': 'Hide the code',
  'Afficher le code': 'Show the code',
  'Nouvelle clé': 'New key',
  'Dernières requêtes des compagnons': 'Latest companion requests',
  'Aucune depuis le démarrage.': 'None since startup.',
  '{n} demande(s) en attente (battletag, annonce)': '{n} pending request(s) (battletag, announcement)',
  '{n} message(s) privé(s) ouvert(s)': '{n} open private message(s)',
  '{n} envoi(s) du compagnon déjà reçu(s), gardés 14 jours pour ignorer ses renvois':
    '{n} companion upload(s) already received, kept 14 days to ignore re-sends',
  'Fermer les messages privés': 'Close private messages',
  'Nouvelle clé : tous les codes de connexion actuels seront refusés. Chaque officier (ou joueur sans guilde) devra recoller le nouveau code en jeu. Continuer ?':
    'New key: all current connection codes will be refused. Each officer (or guildless player) will have to paste the new code in game again. Continue?',
  '♻️ Nouvelle clé : les anciens codes sont refusés.': '♻️ New key: the old codes are refused.',
  '📋 Copié': '📋 Copied',
  '❌ Copie impossible : sélectionne le code à la main.': '❌ Couldn’t copy: select the code by hand.',
  'Fermer tous les messages privés du bot et annuler les demandes en cours ?':
    'Close all of the bot’s private messages and cancel pending requests?',
  '🧹 {privates} message(s) privé(s) fermé(s), {prompts} demande(s) annulée(s).':
    '🧹 {privates} private message(s) closed, {prompts} request(s) cancelled.',
  'il y a {n} s': '{n} s ago',
  'il y a {n} min': '{n} min ago',
  'il y a {h} h {m}': '{h} h {m} ago',
  'il y a {n} j': '{n} d ago',

  // admin.ts: 🔗 Channels
  'Choisis un salon puis': 'Pick a channel, then',
  " : le tableau ou la bannière suit, l'ancien est supprimé. Choisir « aucun » délie l'usage quand c'est possible.":
    ': the board or banner moves there and the old one is deleted. Picking “none” unlinks it when possible.',
  'non lié': 'not linked',
  '— aucun —': '— none —',
  '(bot sans accès)': '(bot has no access)',
  'Délier': 'Unlink',
  'aucun': 'none',
  'Sans catégorie': 'No category',
  '❌ {label} peut être déplacé, pas délié.': '❌ {label} can be moved, not unlinked.',
  'Délier {label} ? {missing}': 'Unlink {label}? {missing}',

  // admin.ts: 🚨 Anomalies
  'Tout': 'All',
  'Bloquantes': 'Blocking',
  'À surveiller': 'To watch',
  'Vider les erreurs': 'Clear errors',
  'Bénignes :': 'Harmless:',
  'Que faire :': 'What to do:',
  "n'est pas dans l'annuaire des battletags. Rangé dessous :": 'is not in the battletag directory. Stored under it:',
  'Ces données reviendraient si le joueur se réinscrivait avec ce battletag.':
    'This data would come back if the player registered again with this battletag.',
  'Supprimer ces données': 'Delete this data',
  'Disparaît tout seul une fois le problème réglé.': 'Goes away by itself once the problem is fixed.',
  'Où': 'Where',
  'Première': 'First',
  'Dernière': 'Last',
  'Contexte': 'Context',
  "Pile d'appels": 'Stack trace',
  'Marquer comme réglée': 'Mark as resolved',
  '✅ Marquée comme réglée : elle reviendra si elle se reproduit.': '✅ Marked as resolved: it will come back if it happens again.',
  'Supprimer pour de bon les données rangées sous {battletag} ?': 'Permanently delete the data stored under {battletag}?',
  '🗑️ {n} élément(s) supprimé(s).': '🗑️ {n} item(s) deleted.',
  'Oublier toutes les erreurs enregistrées ? Elles reviennent si elles se reproduisent. Les problèmes d’intégrité et les orphelins restent affichés.':
    'Forget all recorded errors? They come back if they happen again. Integrity problems and orphans stay listed.',
  '🧹 {n} anomalie(s) oubliée(s).': '🧹 {n} anomaly(ies) forgotten.',

  // admin.ts: 📦 Versions
  'Dernières versions : addon': 'Latest versions: addon',
  "Le compagnon 0.7.5+ envoie ses versions toutes les 2 minutes. ❓ Inconnu : jamais vu avec ce compagnon (trop ancien, ou pas de compagnon du tout). Les retardataires et les inconnus sont cochés d'office.":
    'Companion 0.7.5+ sends its versions every 2 minutes. ❓ Unknown: never seen with this companion (too old, or no companion at all). Those behind and unknown are ticked by default.',
  'Insulter': 'Roast',
  'Taguer {name}': 'Tag {name}',
  'à jour': 'up to date',
  'en retard': 'behind',
  'inconnu': 'unknown',
  'bloqué le': 'blocked on',
  'jamais vu': 'never seen',
  "Personne dans l'annuaire des battletags.": 'Nobody in the battletag directory.',
  'Chargement des versions…': 'Loading versions…',
  "Le bot n'a pas pu lire le tableau de bord : {error}": 'The bot couldn’t read the dashboard: {error}',
  '❌ Choisis un salon.': '❌ Pick a channel.',
  '🤬 Insulter {n} membre(s) dans #{channel} ? Ils seront tagués.': '🤬 Roast {n} member(s) in #{channel}? They will be tagged.',
  '📢 Rappeler la mise à jour à {n} membre(s) dans #{channel} ? Ils seront tagués.':
    '📢 Remind {n} member(s) to update in #{channel}? They will be tagged.',
  '{emoji} Posté dans #{channel}, {n} tagué(s).': '{emoji} Posted in #{channel}, {n} tagged.',

  // admin-settings.ts
  '🏷️ Carte des battletags': '🏷️ Battletag board',
  'La carte publique des battletags sur Discord, redessinée dès l’enregistrement.':
    'The public battletag board on Discord, redrawn as soon as you save.',
  'Persos montrés à partir du niveau': 'Characters shown from level',
  'les plus bas sont cachés de la carte': 'lower ones are hidden from the board',
  'tous les persos': 'all characters',
  'niveau': 'level',
  'Persos par joueur, au plus': 'Characters per player, at most',
  'puis « +N autre(s) »': 'then “+N more”',
  'persos': 'characters',
  'Ordre des joueurs': 'Player order',
  'Ordre d’inscription': 'Sign-up order',
  'Alphabétique': 'Alphabetical',
  'Plus haut niveau d’abord': 'Highest level first',
  '🛡️ Versions minimales': '🛡️ Minimum versions',
  'Garde-fou : un envoi d’un addon ou d’un compagnon plus ancien (ou sans version connue, compagnon avant 0.7.5) n’est pas rangé. Le compagnon le garde et le renvoie : il passe dès que le joueur est à jour. Les bloqués apparaissent dans 📦 Versions.':
    'Safeguard: an upload from an older addon or companion (or with no known version, companion before 0.7.5) is not stored. The companion keeps it and sends it again: it goes through as soon as the player is up to date. Blocked players show up in 📦 Versions.',
  'Addon au moins': 'Addon at least',
  'ex. 0.6.6': 'e.g. 0.6.6',
  'aucun minimum': 'no minimum',
  'Compagnon au moins': 'Companion at least',
  'ex. 0.7.5': 'e.g. 0.7.5',
  '⏱️ Messages automatiques des espions': '⏱️ Spies’ automatic messages',
  'Communs aux trois espions (bot principal, Espion bot, tourne-disque), pendant une session vocale.':
    'Shared by the three spies (main bot, Spy bot, record player), during a voice session.',
  'Statut automatique toutes les': 'Automatic status every',
  'dans le salon des rapports': 'in the reports channel',
  'pas de statut automatique': 'no automatic status',
  'Rappel au hasard après': 'Random reminder after',
  'sans message dans le chat du salon vocal': 'with no message in the voice channel’s chat',
  'pas de rappel': 'no reminder',
  '📅 Activités': '📅 Activities',
  'Les cartes d’activité et le rappel aux remplaçants.': 'Activity cards and the reminder to substitutes.',
  'Rappel aux remplaçants': 'Reminder to substitutes',
  'avant le rendez-vous, s’il reste des places': 'before the meeting time, if spots are left',
  'La carte disparaît': 'The card disappears',
  'après l’heure du rendez-vous': 'after the meeting time',
  'refusé en dessous de {version}': 'refused below {version}',
  'par défaut : {value}': 'default: {value}',
  'par défaut {value}': 'default {value}',
  'Valeurs par défaut': 'Default values',
  'L’Espion bot et le tourne-disque prennent le changement en moins d’une minute.':
    'The Spy bot and the record player pick up the change in less than a minute.',
  '{min} à {max}': '{min} to {max}',
  '{min} à {max}, 0 pour tous': '{min} to {max}, 0 for all',
  '✅ Réglages enregistrés.': '✅ Settings saved.',
  'Thème du site': 'Site theme',
  'Les couleurs du site pour tout le serveur : fond, cadres, rubans et onglets. Clique pour l’essayer sur tout le site, puis enregistre. La page Métiers garde la couleur du métier choisi.':
    'The site’s colours for the whole server: background, frames, ribbons and tabs. Click to try it across the site, then save. The Professions page keeps the colour of the chosen profession.',
  'actuel': 'current',
  'Page Métiers': 'Professions page',
  'Pour chaque métier : sa couleur (fond et cartes, rubans du thème du site) ou un des thèmes (fond, cartes, rubans et onglets). Le fond reste lisse, les cartes gardent leurs paillettes. Pour voir le résultat, ouvre le métier sur la page Métiers après avoir enregistré.':
    'For each profession: its own colour (background and cards, ribbons from the site theme) or one of the themes (background, cards, ribbons and tabs). The background stays plain, the cards keep their sparkles. To see the result, open the profession on the Professions page after saving.',
  'Couleur du métier': 'Profession colour',
  '✅ Thèmes des métiers enregistrés.': '✅ Profession themes saved.',
  '✅ Thème enregistré pour tout le serveur.': '✅ Theme saved for the whole server.',

  // admin-bank.ts
  'Objectif de la banque': 'Bank goal',
  'Actuel :': 'Current:',
  'en banque :': 'in the bank:',
  'ex. Onglet 2': 'e.g. Tab 2',
  'Montant en po': 'Amount in gold',
  "Un nouvel objectif repart avec de nouveaux coffres (25, 50, 75, 100 %), annoncés quand ils s'ouvrent. Ceux que la banque atteint déjà s'ouvrent sans annonce. L'ancien objectif part dans l'historique.":
    'A new goal starts over with new chests (25, 50, 75, 100 %), announced when they open. Those the bank already reaches open without an announcement. The old goal moves to the history.',
  'Objectifs réalisés': 'Goals reached',
  'atteint le': 'reached on',
  '{n} participant': '{n} participant',
  '{n} participants': '{n} participants',
  "« Partager » : le bot remercie dans le salon choisi tous ceux qui ont déposé entre le début de l'objectif et le jour où il a été atteint, chacun mentionné avec son montant.":
    '“Share”: in the chosen channel, the bot thanks everyone who deposited between the start of the goal and the day it was reached, each one mentioned with their amount.',
  'Objectifs précédents': 'Previous goals',
  'non atteint': 'not reached',
  'remplacé le': 'replaced on',
  'Jamais donné': 'Never gave',
  'Jamais donné (aucun dépôt depuis le début)': 'Never gave (no deposit since the start)',
  'Rien donné depuis': 'Nothing given for',
  'jours': 'days',
  'Membres exclus de la liste': 'Members left out of the list',
  '🔍 Chercher un membre…': '🔍 Search for a member…',
  'Personne.': 'Nobody.',
  "Dans la liste aujourd'hui": 'On the list today',
  'La liste est postée chaque soir dans le salon de la banque et affichée sur la page Banque.':
    'The list is posted every evening in the bank channel and shown on the Bank page.',
  '❌ Montant invalide.': '❌ Invalid amount.',
  'Nouvel objectif « {name} » à {gold} po ?\n\nLes coffres repartent à zéro.':
    'New goal “{name}” at {gold} g?\n\nThe chests start over from zero.',
  '🎯 Objectif enregistré.': '🎯 Goal saved.',
  '🙈 Liste réglée.': '🙈 List updated.',

  // admin-data.ts
  'Remises à zéro': 'Resets',
  'Pour qui': 'For whom',
  'Tout le monde': 'Everyone',
  'Oublier les niveaux': 'Forget levels',
  'Reset du classement': 'Reset the ranking',
  'Niveaux : ils reviennent au prochain /reload ou à la prochaine connexion. Classement : duels et coups fatals effacés, les événements déjà reçus ne sont pas recomptés.':
    'Levels: they come back at the next /reload or the next login. Ranking: duels and killing blows are erased, events already received are not counted again.',
  'Tous les membres': 'All members',
  '🔍 Chercher…': '🔍 Search…',
  'Tout cocher': 'Tick all',
  'Supprimer la sélection': 'Delete selection',
  'Rien ici avec ce filtre.': 'Nothing here with this filter.',
  'Rien ici.': 'Nothing here.',
  'Supprimer {n} élément(s) de « {label} » ?\n\n{what}': 'Delete {n} item(s) from “{label}”?\n\n{what}',
  '🗑️ {n} supprimé(s).': '🗑️ {n} deleted.',
  'tout le monde': 'everyone',
  'Oublier les niveaux de {who} ?': 'Forget the levels of {who}?',
  'Remettre à zéro le classement de {who} ?': 'Reset the ranking of {who}?',
};
