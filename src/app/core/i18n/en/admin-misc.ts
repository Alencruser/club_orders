// English texts, keyed by the French text (core/i18n.ts). Area: admin-misc
export const EN: Record<string, string> = {
  // shared by these admin pages (Voir plus, Enregistrer, Couper, il y a… : in other areas)
  'par {name}': 'by {name}',

  // 📜 log (admin-log.ts)
  'Journal des actions': 'Action log',
  'Ce que les admins ont fait sur cette page, le plus récent d’abord.': 'What the admins did on this page, most recent first.',
  'Rien pour l’instant.': 'Nothing yet.',

  // 🔗 pairing (admin-pairing.ts)
  'Le jumelage n’est possible qu’avec la base PostgreSQL : le bot tourne encore sur ses fichiers JSON.':
    'Pairing only works with the PostgreSQL database: the bot is still running on its JSON files.',
  'Code de guilde partagé (swf1.)': 'Shared guild code (swf1.)',
  '🟢 Ouvert': '🟢 Open',
  '🔴 Coupé': '🔴 Cut off',
  '{paired} jumelé(s) sur {total} joueur(s)': '{paired} paired out of {total} player(s)',
  'Couper le code partagé': 'Cut off the shared code',
  'Rouvrir le code partagé': 'Reopen the shared code',
  'Ouvert : les compagnons qui ont le code des infos de guilde envoient encore, sans dire qui ils sont.':
    'Open: companions that have the guild info code still send, without saying who they are.',
  'Coupé : seuls les compagnons jumelés envoient (les autres affichent « code de guilde coupé »).':
    'Cut off: only paired companions send (the others show “guild code cut off”).',
  'Pas encore jumelés ({n})': 'Not paired yet ({n})',
  'Tout le monde est jumelé': 'Everyone is paired',
  'Ils jumellent leur compagnon avec /compagnon sur Discord ou la page 🔗 Mon compagnon.':
    'They pair their companion with /compagnon on Discord or the 🔗 My companion page.',
  'Jumelés ({n})': 'Paired ({n})',
  'PC sans nom': 'Unnamed PC',
  'utilisé {ago}': 'used {ago}',
  'jamais utilisé': 'never used',
  'Personne n’est encore jumelé.': 'Nobody is paired yet.',
  '{n} joueur(s) ne sont pas encore jumelés : leurs compagnons n’enverront plus rien.':
    '{n} player(s) are not paired yet: their companions will stop sending anything.',
  'Couper le code de guilde partagé ?': 'Cut off the shared guild code?',
  'Seuls les compagnons jumelés pourront encore envoyer.': 'Only paired companions will still be able to send.',
  '✅ Code partagé rouvert': '✅ Shared code reopened',
  '✅ Code partagé coupé': '✅ Shared code cut off',
  'Couper « {device} » de {name} ?': 'Unpair “{device}” from {name}?',
  'Ce PC ne pourra plus rien envoyer ; {name} devra le jumeler à nouveau.':
    'This PC won’t be able to send anything anymore; {name} will have to pair it again.',

  // 🚶 follow sessions (admin-follow.ts)
  'Sessions de suivi': 'Follow sessions',
  '{n} session(s), {time} comptées.': '{n} session(s), {time} counted.',
  'Une session ignorée reste listée mais ne compte nulle part (bilan, site, titres, hauts faits, défis). Les hauts faits déjà débloqués restent.':
    'An ignored session stays listed but counts nowhere (summary, site, titles, achievements, challenges). Achievements already unlocked stay.',
  '🔍 Suiveur ou suivi…': '🔍 Follower or followed…',
  'Plus d’1 h': 'Over 1 h',
  'Ignorées': 'Ignored',
  'Plus récentes': 'Most recent',
  'Plus longues': 'Longest',
  'en cours': 'ongoing',
  'Le perso est à la corbeille : la session ne compte plus, elle recompte s’il est rétabli':
    'The character is in the trash: the session no longer counts, it counts again if the character is restored',
  'corbeille': 'trash',
  'ignorée': 'ignored',
  '↩️ Compter': '↩️ Count',
  '🚫 Ignorer': '🚫 Ignore',
  'En cours : l’addon la renverrait, ignore-la plutôt': 'Ongoing: the addon would send it again, ignore it instead',
  'Aucune session.': 'No sessions.',
  '🚫 Session ignorée.': '🚫 Session ignored.',
  '↩️ Session recomptée.': '↩️ Session counted again.',
  'Supprimer pour de bon la session de {who} → {target} ({time}) ?': 'Delete the session {who} → {target} ({time}) for good?',
  '🗑️ Session supprimée.': '🗑️ Session deleted.',

  // 📇 directory (admin-directory.ts)
  '🔍 Membre, battletag ou perso…': '🔍 Member, battletag or character…',
  '➕ Ajouter un membre': '➕ Add a member',
  'Pseudo Discord': 'Discord name',
  'Pseudo Discord (2 lettres min.)': 'Discord name (2 letters min.)',
  'Chercher': 'Search',
  'déjà dans l’annuaire': 'already in the directory',
  'Choisir': 'Choose',
  'Nom#1234': 'Name#1234',
  'Persos inactifs ({n})': 'Inactive characters ({n})',
  'Rien reçu depuis plus de {days} jours (ni connexion, ni banque, ni suivi, ni métiers), le plus ancien d’abord : peut-être supprimés en jeu.':
    'Nothing received for more than {days} days (no login, bank, follow or professions), oldest first: maybe deleted in game.',
  'Les connexions ne sont suivies que depuis le 24/11 : un perso juste pas joué depuis apparaît aussi, vérifie avec son joueur.':
    'Logins have only been tracked since 24/11: a character simply not played since then shows up too, check with its player.',
  'Coche ceux à mettre à la corbeille ; ils restent rétablissables, et leur historique compte toujours pour leur joueur.':
    'Tick the ones to move to the trash; they can still be restored, and their history still counts for their player.',
  'niv. {n}': 'lvl {n}',
  'relié à la main': 'linked by hand',
  'à {player}': '{player}’s',
  'Tout décocher': 'Untick all',
  'Tout cocher': 'Tick all',
  'Mettre à la corbeille ({n})': 'Move to the trash ({n})',
  'Joueurs ({shown}/{total})': 'Players ({shown}/{total})',
  'Trier par': 'Sort by',
  'nom': 'name',
  'activité la plus récente': 'most recent activity',
  'activité la plus ancienne': 'oldest activity',
  'plus sur le serveur': 'no longer on the server',
  'sans battletag': 'no battletag',
  '{n} perso(s)': '{n} character(s)',
  '✏️ Modifier': '✏️ Edit',
  'avec ses niveaux, persos et classement': 'with their levels, characters and ranking',
  'Relié à la main, sans battletag : il garde ses persos le jour où il donne son battletag. Pour le retirer, délie ses persos ✂️.':
    'Linked by hand, without a battletag: they keep their characters the day they give their battletag. To remove them, unlink their characters ✂️.',
  'Ses persos': 'Their characters',
  '(le plus récemment actif d’abord)': '(most recently active first)',
  'Ce n’est pas son perso : le délier': 'Not their character: unlink it',
  'Délier': 'Unlink',
  'Supprimé en jeu : à la corbeille': 'Deleted in game: move to the trash',
  'Corbeille': 'Trash',
  'Aucun perso.': 'No characters.',
  '💤 : rien reçu depuis plus de {days} jours (ni connexion, ni banque, ni suivi, ni métiers) : peut-être supprimé en jeu.':
    '💤: nothing received for more than {days} days (no login, bank, follow or professions): maybe deleted in game.',
  '✂️ délie un perso qui n’est pas à lui, 🪦 met à la corbeille un perso supprimé en jeu (rétablissable).':
    '✂️ unlinks a character that isn’t theirs, 🪦 moves a character deleted in game to the trash (can be restored).',
  'Personne.': 'Nobody.',
  'Persos sans joueur ({n})': 'Characters without a player ({n})',
  'Vus dans la banque ou le suivi, mais le bot ne sait pas à qui ils sont : leurs dépôts et leur temps de suivi ne comptent pour personne.':
    'Seen in the bank or the follow log, but the bot doesn’t know whose they are: their deposits and follow time count for nobody.',
  'Relie-les à un membre Discord, même sans battletag : le lien reste quand il donnera le sien.':
    'Link them to a Discord member, even without a battletag: the link stays when they give theirs.',
  'Seuls les joueurs de l’annuaire sont proposés : active la liste complète des membres (MEMBERS_INTENT) pour choisir n’importe qui, avec des suggestions.':
    'Only players from the directory are offered: turn on the full member list (MEMBERS_INTENT) to pick anyone, with suggestions.',
  '{n} ligne(s) de banque': '{n} bank line(s)',
  '{n} suivi(s)': '{n} follow(s)',
  'attend le battletag {battletag} (personne ne l’a dans l’annuaire)': 'waiting for battletag {battletag} (nobody has it in the directory)',
  'métiers importés par': 'professions imported by',
  ' : relie-le pour les ajouter au Grimoire': ': link it to add them to the Grimoire',
  'Membre…': 'Member…',
  '⭐ Ressemble à': '⭐ Looks like',
  'Annuaire': 'Directory',
  'Autres membres du serveur': 'Other server members',
  'Relier': 'Link',
  'Tous les persos ont leur joueur 🎉': 'Every character has its player 🎉',
  'Importer le fichier d’addon d’un joueur': 'Import a player’s addon file',
  'Pour un joueur sans compagnon : il t’envoie son fichier WallOfShameForever.lua (dossier':
    'For a player without the companion: they send you their WallOfShameForever.lua file (folder',
  ', tu choisis le joueur puis le fichier.': ', you pick the player, then the file.',
  'Ses persos lui sont reliés et leurs métiers entrent dans Métiers. Il peut aussi le faire lui-même sur la page /importer.':
    'Their characters get linked to them and their professions go into Professions. They can also do it themselves on the /importer page.',
  'Joueur…': 'Player…',
  'Corbeille ({n})': 'Trash ({n})',
  'Persos supprimés, gardés avec leurs données : l’addon les renvoie, le bot les ignore. Leurs dépôts et suivis passés comptent toujours pour leur joueur. Rétablir les remet exactement à leur place.':
    'Deleted characters, kept with their data: the addon still sends them, the bot ignores them. Their past deposits and follows still count for their player. Restoring puts them back exactly where they were.',
  'le {date}': 'on {date}',
  'Rétablir': 'Restore',
  'Aucun.': 'None.',
  'Mettre {n} perso(s) à la corbeille ?': 'Move {n} character(s) to the trash?',
  'Rétablissables depuis 🪦 Corbeille.': 'They can be restored from 🪦 Trash.',
  '🪦 {n} perso(s) à la corbeille.': '🪦 {n} character(s) moved to the trash.',
  '↩ {n} perso(s) rétabli(s).': '↩ {n} character(s) restored.',
  'pas vu depuis le 24/11 (début du suivi des connexions)': 'not seen since 24/11 (start of login tracking)',
  'actif il y a moins d’une heure': 'active less than an hour ago',
  'actif il y a {n} h': 'active {n} h ago',
  'actif il y a {n} j': 'active {n} d ago',
  'Personne trouvé avec ce nom.': 'Nobody found with that name.',
  '✅ Annuaire mis à jour.': '✅ Directory updated.',
  'Supprimer {name} ({battletag}) de l’annuaire ?': 'Remove {name} ({battletag}) from the directory?',
  'Supprimer {name} ({battletag}) de l’annuaire avec ses niveaux, persos et scores ?':
    'Remove {name} ({battletag}) from the directory with their levels, characters and scores?',
  '🗑️ {name} supprimé.': '🗑️ {name} deleted.',
  '🪦 {name} à la corbeille.': '🪦 {name} moved to the trash.',
  '↩ {name} rétabli.': '↩ {name} restored.',
  '🧭 {key} relié à {member}.': '🧭 {key} linked to {member}.',
  '✂️ {key} délié.': '✂️ {key} unlinked.',
};
