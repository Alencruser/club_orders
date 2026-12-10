// Shapes of the bot's /api (bot-bagarre, src/web.js).

export interface Me {
  user: { id: string; name: string; avatar: string | null };
  guild: { id: string; name: string; icon: string | null };
  characters: Character[];
  note: string | null;
  admin?: boolean; // bot admin: may share the guild cards on Discord
  feedbackAdmin?: boolean; // SITE_ADMINS: may read the hidden /feedback page
  siteAdmin?: boolean; // SITE_ADMINS: may use the hidden /admin page
  // the player's addon and companion versions (bot: version-nag.js); null: not in the directory
  versions?: MyVersions | null;
  pairing?: boolean; // companion pairing open (bot on PostgreSQL): « Mon compagnon » page
  edition?: 'bagarre' | 'public'; // bot: edition.js (also GET /api/edition, core/edition.service.ts)
  brand?: string;
  features?: { voice: boolean; secretSanta: boolean }; // Bagarre-only extras
  platform?: boolean; // Guild Club platform admin (PLATFORM_ADMINS): ☰ 🛰️ Plateforme
  guilds?: GuildChoice[]; // servers this account may open (Guild Club: several → ☰ « Changer de serveur »)
  theme?: string; // site colour theme chosen in /admin (core/themes.ts)
  professionThemes?: Record<string, string>; // Métiers page, per profession: 'palette' or a theme id
}

// 🛰️ Plateforme (Guild Club, bot: web.js /api/platform/guilds)
export interface PlatformGuild {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'suspended' | string;
  createdAt: number;
  activatedAt: number | null;
  icon: string | null;
  members: number | null;
  present: boolean; // the bot is still on the server
  owner: { id: string; name: string | null } | null; // server owner (support, payment)
}

// A Discord server the player may open (bot: web.js, /api/me/guilds)
export interface GuildChoice {
  id: string;
  name: string;
  icon: string | null;
}

// Companion pairing (bot: pairing.js): a 6-character code, the player's paired PCs
export interface PairingCode {
  code: string; // K7P-Q2M
  expiresAt: number; // ms
}

export interface PairedDevice {
  id: string;
  userId: string;
  name: string;
  createdAt: number; // ms
  lastUsedAt: number | null;
}

export interface AdminCompanions {
  available: boolean; // false: bot still on JSON files, no pairing
  sharedKey?: boolean; // the guild's shared swf1. code still accepted
  paired?: { userId: string; name: string; devices: PairedDevice[] }[];
  unpaired?: { userId: string; name: string; battletag: string }[];
}

export interface MyVersions {
  status: 'ok' | 'late' | 'unknown'; // unknown: never seen with a companion 0.7.5+
  addon: string | null;
  companion: string | null;
  addonBehind: boolean;
  companionBehind: boolean;
  latest: { addon: string | null; companion: string | null; curseforge: string | null; companionUrl: string | null };
}

export interface Character {
  name: string;
  realm: string;
  class: string | null; // WARRIOR, MAGE…
  level: number | null;
}

// craftdata.json of the bot (SkillUp Forever + wago.tools), plus profession names and blocks.
export interface Recipe {
  s: number; // profession (skill line)
  t: [number, number, number, number]; // orange, yellow, green, grey
  r: [number, number][]; // reagents: [itemId, quantity]
  o: [number, number] | null; // output: [itemId, quantity]
  scroll: [number, number] | null; // [recipe item, profession level]
  fee: [number, number] | null; // [trainer price in copper, profession level]
  tr?: number | null; // set of trainers who teach it (Catalog.trainerSets)
}

export interface ItemInfo {
  n: string; // name
  q: number; // quality
  slot: number;
  lvl: number; // required level
  ilvl: number;
  c: number | null;
  sc: number | null;
}

export interface Catalog {
  build: string;
  importedAt: number;
  recipes: Record<string, Recipe>;
  items: Record<string, ItemInfo>;
  names: Record<string, string>; // recipe names (enchants have no item)
  areas: Record<string, string>;
  scrollDrops: Record<string, [number, number][]>;
  worldDrops: number[];
  limited: Record<string, [number, number][]>; // pattern → [vendor NPC, stock]
  trainerSets?: Record<string, number[]>; // NPC ids
  professions: Record<string, string>;
  blocks: { key: string; title: string; skills: number[] }[];
}

export interface Artisan {
  key: string; // "name-realm", lower case
  name: string;
  realm: string;
  class: string | null;
  userId: string | null;
  note: string | null;
  updatedAt: number | null;
  professions: Record<
    string,
    {
      name: string;
      level: number | null;
      max: number | null;
      recipes: Record<string, number | null> | null;
    }
  >;
}

// Wowhead tooltip, cached by the bot.
// 📤 Import of the addon's file: one character found in it, and what the import does with it
export interface AddonImportRow {
  key: string;
  name: string;
  realm: string;
  class: string | null;
  level: number | null;
  // mine: already linked to this account; link: linked to it when saved; pending: waits for an admin (imports
  // before 08/12/2026); other: someone else's (character or battletag), ignored; trashed: in the trash bin, ignored
  status: 'mine' | 'link' | 'pending' | 'other' | 'trashed';
  professions: { name: string; level: number | null; max: number | null; recipes: number | null }[];
  // Grimoire: new readings, or the same as already kept (null: no profession in the file)
  grimoire?: 'new' | 'same' | null;
  // Armurerie: new (items, talents), sharing turned off in the addon (removed), or already up to date
  armory?: { state: 'new' | 'off' | 'same'; items?: number; talents?: boolean } | null;
  // battletag of the file, linked to this account when saved (free, and the account has none)
  battletag?: string | null;
}

// A trainer, vendor or monster, from its Wowhead page (« 📍 Obtention »)
export interface NpcInfo {
  name: string | null; // null: unknown to Wowhead (unknown true)
  unknown?: boolean;
  zone: string | null;
  coords: [number, number] | null;
  level: string | null; // "37", "8 - 12", "??"
  kind: string | null; // Élite, Rare, Rare élite, Boss; null: normal
}

// Sources of a pattern from Wowhead: quests that give it, NPCs that sell or drop it, and the kinds of
// source (5 vendor, 4 quest, 2 drop…) even when Wowhead names nobody
export interface PatternSources {
  // Wowhead (null: not fetched yet)
  more: ({ quest: number; name: string; zone: string | null } | { npc: number; name: string; zone: string | null; kind: 'vendor' | 'drop' })[] | null;
  source: number[] | null;
  // ForeverDB.net (English names): vendors [npc, copper, limited], vendor count, drop [monster, %, sources,
  // Classic data], quests [[name, Classic data]], reputation [faction, rank], drops seen [times, players]
  fdb: {
    v?: [number, number, number][];
    vc?: number;
    d?: [string, number | null, number, boolean];
    q?: [string, boolean][];
    r?: [string, number];
    s?: [number, number];
  } | null;
  fdbNpcs: Record<string, [string, number | null, number | null, string | null, boolean] | null>; // name, x, y, side A/H, seen in Forever
  // ForeverDB.net: monsters the item was seen dropping from in Forever [npc (null: name only), English name, %, corpses looted]
  fdbMobs?: [number | null, string, number | null, number | null][] | null;
}

export interface Tooltip {
  icon: string;
  stats: [string, number][];
  armor: number | null;
  source: number[];
  // one line: left part and right part (e.g. "Torse" … "Tissu"), each made of colored pieces
  lines: { left: TextPiece[]; right: TextPiece[] }[];
}

export interface TextPiece {
  text: string;
  cls: string; // q0…q5 quality colors, q yellow, b bold, '' white
}

export type OrderStatus = 'pending' | 'done' | 'refused' | 'cancelled';

export interface Order {
  id: string;
  createdAt: number; // ms
  updatedAt: number;
  buyer: {
    userId: string;
    name: string;
    realm: string;
    class: string | null;
    level: number | null;
  };
  artisan: { key: string; name: string; realm: string; userId: string | null };
  item: { itemId: number | null; spellId: number; name: string };
  qty: number;
  note: string;
  status: OrderStatus;
  reason: string;
  reply?: string;
  readyAt?: number; // done since (ms)
  // handed over: confirmed by the buyer, the artisan, or automatically after 14 days
  received?: { at: number; by: 'buyer' | 'artisan' | 'auto'; name: string | null };
  archived?: boolean; // kept only in this browser (from the time the bot forgot finished orders)
}

// Suggestion or bug sent from the site (read on the hidden /feedback page)
export interface FeedbackItem {
  id: string;
  createdAt: number; // ms
  type: 'suggestion' | 'bug';
  text: string;
  page: string;
  userId: string;
  name: string;
  status: 'new' | 'done';
  up: number; // 👍 votes on Discord
  down: number;
  score: number; // up - down
  links: string[]; // Discord messages where it was shared
}

// Guild bank (bot: bank.js, /api/bank). Amounts in copper, dates in seconds.
export interface BankTx {
  at: number;
  copper: number;
  name: string;
}
export interface BankMember {
  id: string;
  userId: string | null;
  linked: boolean;
  name: string;
  title?: string | null;
  avatar?: string | null;
  move: number | null; // places won (+) or lost (-) since last week
  seasonNet: number;
  net: number;
  dep: number;
  wd: number;
  deposits: number;
  withdrawals: number;
  maxDep: BankTx | null;
  maxWd: BankTx | null;
  minDep: BankTx | null;
  streak: number;
  bestStreak: number;
  characters: string[];
}
// 🕵️ Espionnage tab of /admin. startedAt / now in ms, talk times (ms) in ms.
export interface AdminSpyBot {
  key: 'main' | 'espion' | 'music';
  label: string;
  command: string;
  online: boolean;
  error?: string;
  bot?: { name: string; avatar: string | null };
  resident?: { channelId: string; channelName: string | null } | null;
  reportChannelId?: string | null;
  defaultReportChannelId?: string | null;
  session?: {
    channelId: string;
    channelName: string;
    startedAt: number;
    startedBy: string | null;
    participants: { userId: string; name: string; ms: number; present: boolean }[];
  } | null;
  voiceChannels?: { id: string; name: string; humans: number; bot: boolean; joinable: boolean }[];
}
export interface AdminSpy {
  bots: AdminSpyBot[];
  now: number;
}
// Server settings changed on /admin (bot settings.js), in minutes; 0 turns off what can be turned off
export interface AdminSettingsValues {
  spy: { statusMin: number; reminderMin: number };
  activity: { remindBeforeMin: number; expireAfterMin: number };
  versions: { minAddon: string; minCompanion: string }; // '' = no minimum
  battletags: { minLevel: number; perCard: number; order: 'joined' | 'name' | 'level' }; // the Discord board
  site: { theme: string }; // core/themes.ts
  professionThemes: Record<string, string>; // 'palette' or a theme id, per profession (core/themes.ts)
  lang?: { bot: '' | 'fr' | 'en' }; // Guild Club: the bot's language on Discord ('' = the Discord server's)
}
export interface AdminSettings {
  settings: AdminSettingsValues;
  defaults: AdminSettingsValues;
  limits: Record<string, Record<string, [number, number, boolean] | 'version' | string[]>>; // [min, max, 0 allowed] | choices
}
// 🏅 Score (test) tab: the guild help score, recomputed by the bot (score.js). Weights: tenths of a point
// (q*, b*, craft), percents (*Pct), points (goldFloor), all integers.
export interface ScoreWeights {
  qGrey: number;
  qWhite: number;
  qGreen: number;
  qBlue: number;
  qEpic: number;
  effortMinPct: number;
  effortMaxPct: number;
  b1: number;
  b20: number;
  b40: number;
  b50: number;
  itemValuePct: number;
  itemsCapPct: number;
  itemsFloor: number;
  goldCapPct: number;
  goldFloor: number;
  craftsCapPct: number;
  craftsFloor: number;
  autoPct: number;
  craft: number;
  followEveryMin: number;
  followBase: number;
  followStep: number;
  followMaxPct: number;
  followDailyCap: number;
}
export interface AdminScoreLine {
  at: number; // ms
  cat: 'items' | 'gold' | 'crafts' | 'follow';
  points: number;
  text: string;
  calc: string;
}
export interface AdminScoreMember {
  userId: string;
  name: string;
  gold: number; // after the cap (can be negative)
  goldRaw: number;
  items: number; // after the cap
  itemsRaw: number;
  crafts: number; // after the cap
  craftsRaw: number;
  follow: number; // received − given, no cap
  capped: ('items' | 'gold' | 'crafts')[];
  total: number;
  role: string | null; // tier reached by the all-time score (Discord role)
  lines: AdminScoreLine[];
}
// 🤝 Entraide (players' page): the same score without the roles nor the lines left out
export interface HelpScoreMember {
  rank: number;
  userId: string;
  name: string;
  items: number;
  gold: number;
  crafts: number;
  follow: number;
  total: number;
  capped: ('items' | 'gold' | 'crafts')[];
  lines: AdminScoreLine[];
}
export interface HelpScore {
  period: 'month' | 'all';
  since: number;
  weights: ScoreWeights;
  members: HelpScoreMember[];
}
export interface ScoreRoleTier {
  key: string;
  name: string;
  min: number;
  roleId: string | null;
}
export interface ScoreRolesSync {
  added: number;
  removed: number;
  errors: string[];
}
export interface ScoreRoles {
  enabled: boolean;
  tiers: ScoreRoleTier[];
  guildRoles: { id: string; name: string; color: string; editable: boolean; dangerous: boolean }[];
}
export interface AdminScore {
  period: 'month' | 'all';
  since: number; // ms, 0 for all
  weights: ScoreWeights;
  defaults: ScoreWeights;
  members: AdminScoreMember[];
  excluded: { at: number; text: string; reason: string }[];
  roles: ScoreRoles;
}
// 📜 Journal des actions (État tab): one admin action
export interface AdminLogEntry {
  at: number; // seconds
  userId: string;
  name: string;
  what: string;
}
// 🚶 Suivi tab: every follow session, to ignore or delete
export interface AdminFollowSession {
  id: string;
  key: string;
  name: string; // the follower's character
  realm: string;
  userId: string | null;
  member: string | null;
  target: string;
  targetUserId: string | null;
  targetMember: string | null;
  start: number;
  seconds: number;
  done: boolean;
  ignored: { at: number; by: string | null } | null;
  trashed?: boolean; // the follower is in the corbeille: masked, counted again if restored
}
export interface AdminFollow {
  sessions: AdminFollowSession[];
  now: number;
}
// 🏆 Paliers tab: the measures, their achievements and the members' values
export interface AdminTierAchievement {
  id: string;
  name: string;
  rarity: AchievementDef['rarity'];
  icon: string | null;
  desc: string;
  ownDesc: string | null; // custom tier: the description typed (empty: the default one)
  target: number;
  custom: boolean;
  holders: number;
  createdAt: number | null;
  createdBy: string | null;
}
export interface AdminTierMeasure {
  key: string;
  cat: AchievementDef['cat'];
  label: string;
  unit: 'count' | 'copper' | 'seconds';
  desc: string; // default description, {v} = the goal
  achievements: AdminTierAchievement[];
  values: { userId: string; name: string; value: number }[];
}
export interface AdminTiers {
  measures: AdminTierMeasure[];
}

// 📇 Annuaire tab of /admin. Dates: at in ms for forgotten characters.
export interface AdminDirectoryPlayer {
  userId: string;
  name: string;
  avatar: string | null;
  inGuild: boolean;
  battletag: string;
  noBattletag?: boolean; // only characters linked by hand on the site
  classKey: string | null;
  classId: string | null;
  classLabel: string | null;
  classIcon: string | null;
  // every character, most recently active first; known: sent by the companion (class, level), else linked
  // by hand; lastSeen: last activity received (s): companion send, bank line, follow, professions
  characters: {
    key: string;
    name: string;
    realm: string;
    classKey: string | null;
    classLabel: string | null;
    level: number | null;
    known: boolean;
    lastSeen: number | null;
  }[];
  links: string[]; // character keys (names in lower case), for the search
  lastSeen: number | null; // the player's most recent activity
}
export interface AdminDirectory {
  players: AdminDirectoryPlayer[];
  classes: { id: string; key: string; label: string; icon: string | null }[];
  // suggest: members whose name looks like the character's (only with the full member list)
  // waiting: battletag sent by the companion that nobody has in the directory (else seen in bank / follow)
  unlinked: {
    key: string;
    name: string;
    realm: string;
    bank: number;
    follow: number;
    last: number;
    suggest?: string[];
    waiting?: string | null;
    classKey?: string | null;
    level?: number | null;
    // professions imported by a player (📤), waiting for an admin to link the character
    imported?: { by: string; byName: string; at: number; professions: string };
  }[];
  members: AdminMemberHit[] | null; // every human of the server, null without the members intent
  forgotten: { key: string; name: string; realm: string; at: number; by: string | null }[];
}
export interface AdminMemberHit {
  userId: string;
  name: string;
  username: string;
  avatar: string | null;
  registered: boolean;
}

// 🏦 Banque tab of /admin. Amounts in copper, dates in seconds.
export interface AdminBank {
  goal: { copper: number; name: string; since: number | null };
  money: number | null;
  history: { copper: number; name: string; since: number | null; until: number; reachedAt: number | null }[];
  // goals reached, latest first; key: the share card « thanks:<key> »; donors: members who gave during it
  reached?: { key: string; name: string; copper: number; since: number | null; reachedAt: number; donors: number; total: number }[];
  neverGave: { days: number | null; excluded: string[] };
  list: { userId: string; name: string }[]; // who is in « Jamais donné » with these settings
  players: { userId: string; name: string }[]; // directory members, to leave some out
}

export interface BankSummary {
  guildName: string | null;
  goal: number;
  goalName: string; // set on /admin (🏦 Banque)
  neverGaveTitle: string; // « Jamais donné » or « Rien donné depuis N jours »
  neverGaveDays: number | null;
  money: number | null;
  moneyAt: number | null;
  since: number | null;
  last: { at: number; name: string } | null;
  monthName: string;
  seasonStart: number;
  // current weekly season (Monday 0:00 to next Monday, Paris time), seconds
  week: {
    start: number;
    end: number;
    dep: number;
    wd: number;
    // move: places won (+) or lost (-) vs last week's final ranking; null: not ranked last week
    // entered: not ranked at all last week (gave nothing)
    top: {
      id: string;
      userId: string | null;
      name: string;
      net: number;
      move: number | null;
      entered: boolean;
      avatar?: string | null;
    }[];
  };
  // top 5 net balances (deposited minus withdrawn) since the start, per member
  topDonors: { id: string; userId: string | null; name: string; net: number; avatar?: string | null }[];
  milestones: { percent: number; at: number | null }[];
  members: BankMember[];
  records: {
    deposit: (BankTx & { character: string }) | null;
    withdraw: (BankTx & { character: string }) | null;
  };
  patron: BankMember | null;
  rat: BankMember | null;
  war: { out: number; in: number; count: number };
  neverGave: { userId: string; name: string | null; avatar?: string | null }[];
  days: { day: string; dep: number; wd: number }[];
  recent: {
    id: number;
    at: number;
    type: 'deposit' | 'withdraw';
    copper: number;
    character: string;
    name: string;
    guild: boolean;
    ignored?: boolean; // an admin ignored it: counts nowhere
  }[];
}

// One guild bank line for the admins (SITE_ADMINS, /api/bank/lines). at in seconds.
export interface BankLine {
  id: number;
  at: number;
  type: 'deposit' | 'withdraw';
  copper: number;
  character: string;
  guild: boolean; // effort de guilde: not counted for the player
  ignored: boolean; // counts nowhere
}

// Follow time (bot: follow.js, /api/follow). Durations in seconds.
export interface FollowMember {
  id: string;
  userId: string | null;
  linked: boolean;
  name: string;
  title?: string | null;
  avatar?: string | null;
  move: number | null;
  season: number;
  seconds: number;
  week: number;
  sessions: number;
  targets: {
    name: string;
    userId: string | null;
    member: string | null;
    seconds: number;
    count: number;
  }[];
  characters: { name: string; seconds: number }[];
}
export interface FollowSummary {
  total: number;
  seasonStart: number;
  members: FollowMember[];
}

// Titles and achievements (bot: gamification.js, titles.js, /api/achievements)
export interface Title {
  id: string;
  name: string;
  min: number;
}
export interface TitleProgress {
  current: Title | null;
  next: Title | null;
  value: number;
}
export interface AchievementDef {
  id: string;
  cat: 'bank' | 'follow' | 'craft';
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  desc: string;
  measure?: string;
  unit?: 'count' | 'copper' | 'seconds' | 'bool';
  icon?: string | null; // tiers created on /admin
  custom?: boolean;
}
export interface AchievementsSummary {
  definitions: AchievementDef[];
  titles: { bank: Title[]; follow: Title[]; craft: Title[] };
  players: {
    userId: string;
    name: string;
    avatar?: string | null;
    delivered: number;
    deliveredSeason: number;
    titles: { bank: TitleProgress; follow: TitleProgress; craft: TitleProgress };
    achievements: {
      id: string;
      value: number;
      target: number;
      done: boolean;
      unlockedAt: number | null;
    }[];
  }[];
  seasonStart: number;
  seasons: Season[];
  challenges: Challenge[];
}

export interface SeasonWinner {
  userId: string;
  name: string;
  value: number;
}
export interface Season {
  week: number;
  start: number;
  end: number;
  bank: SeasonWinner | null;
  follow: SeasonWinner | null;
  craft: SeasonWinner | null;
}

// Guild challenge, created by an admin (bot: gamification.js). Dates in seconds.
export type ChallengeType = 'deposits' | 'deposited' | 'follow' | 'delivered';
export interface Challenge {
  id: string;
  title: string;
  type: ChallengeType;
  target: number;
  start: number;
  end: number;
  reward: string;
  progress: number;
  status: 'upcoming' | 'active' | 'done' | 'failed';
  completedAt: number | null;
}

// Home page (bot: home.js, /api/home). Dates in seconds.
export interface HomePerson {
  userId: string | null;
  name: string;
  avatar: string | null;
}
export interface HomeEvent {
  id: string;
  type: string;
  at: number;
  player?: HomePerson;
  name?: string;
  class?: string;
  level?: number;
  zone?: string | null;
  killer?: string | null;
  opponent?: string;
  copper?: number;
  percent?: number;
  title?: string;
  rarity?: string;
  reward?: string;
  start?: number;
  end?: number;
  bank?: HomePerson & { value: number };
  follow?: HomePerson & { value: number };
  craft?: HomePerson & { value: number };
}
export interface HomeData {
  me: HomePerson & {
    titles: { bank?: string | null; follow?: string | null; craft?: string | null };
    trophies: number;
    trophiesTotal: number;
    next: (AchievementDef & { value: number; target: number; share: number })[];
    characters: { name: string; realm: string; class: string; level: number }[]; // the player's own
  };
  bank: {
    goal: number;
    money: number | null;
    milestones: { percent: number; at: number | null }[];
  };
  challenges: Challenge[];
  season: {
    start: number;
    end: number;
    bank: (HomePerson & { value: number }) | null;
    follow: (HomePerson & { value: number }) | null;
    craft: (HomePerson & { value: number }) | null;
  };
  feed: HomeEvent[];
  activities: {
    id: string;
    type: string;
    label: string;
    emoji: string;
    title: string | null;
    at: number;
    level: number | string | null;
    organizer: HomePerson;
    members: number;
  }[];
  members: (HomePerson & { characters: { name: string; class: string; level: number }[] })[];
  versions: {
    curseforge: string;
    addon: { version: string; url: string } | null;
    companion: {
      version: string;
      url: string;
      windows: string | null;
      mac: string | null;
      macIntel: string | null;
    } | null;
  } | null;
  // 🎅 who I offer a gift to; absent or null when I don't take part
  secretSanta?: HomeSecretSanta | null;
}
export interface HomeSecretSanta {
  drawnAt: number; // the draw: the browser remembers per draw that the ticket is scratched
  to: {
    userId: string;
    name: string;
    avatar: string | null;
    characters: { name: string; realm: string; class: string; level: number | null }[];
  };
}
// 🎅 Secret Santa tab of /admin: who takes part, never who offers to whom
export interface AdminSecretSanta {
  active: boolean;
  drawnAt?: number;
  participants: { userId: string; name: string }[];
}

// Admin page (bot: admin-web.js, /api/admin/*, SITE_ADMINS only). Dates in ms.
export interface AdminSlot {
  key: string;
  emoji: string;
  label: string;
  what: string;
  missing?: string; // what happens without a channel
  note?: string; // read-only: where it is set
  unlinkable: boolean;
  readOnly: boolean;
  channelId: string | null;
  channelName: string | null;
  problem: string | null;
}

export interface AdminAnomaly {
  id: string;
  kind: 'log' | 'interaction' | 'rejection' | 'uncaught' | 'integrity' | 'orphan';
  kindLabel: string;
  severity: 'red' | 'orange' | 'benign';
  title: string;
  hint: string | null;
  feature: string | null;
  where: string | null;
  code: string | number | null;
  count: number | null;
  first: number | null;
  last: number | null;
  message: string | null;
  stack: string | null;
  context: { action: string | null; user: string | null; channel: string | null; at: number | null } | null;
  battletag: string | null;
  items: string[] | null; // orphan: what is stored under the battletag
}

export interface AdminState {
  now: number;
  version: { hash: string; subject: string; date: number | null } | null; // date in seconds
  startedAt: number;
  ping: number;
  memoryMb: number;
  receiver: {
    port: number | null;
    route: string | null;
    listening: boolean;
    url: string | null;
    requests: { type: string; label: string; at: number; status: number; text: string; test?: boolean }[];
  };
  adminPublic: boolean;
  keyPresent: boolean;
  filters: { guild: string | null; realm: string | null };
  pending: { prompts: number; privates: number; seen?: number };
  warnings: string[];
  slots: AdminSlot[];
  counts: { key: string; emoji: string; label: string; unit: string; count: number }[];
  anomalies: {
    items: AdminAnomaly[];
    benign: { key: string; label: string; count: number; last: number }[];
    counts: { red: number; orange: number; benign: number };
  };
}

// 📦 Versions tab: who is behind on the addon or the companion (bot: version-nag.js). at in seconds.
export interface AdminVersionMember {
  userId: string;
  name: string;
  avatar: string | null;
  battletags: string[];
  addon: string | null;
  companion: string | null;
  at: number | null;
  status: 'ok' | 'late' | 'unknown';
  blocked: { at: number; reason: string | null } | null; // last send refused by the minimum versions
}

export interface AdminVersions {
  latest: { addon: string | null; companion: string | null; curseforge: string | null; companionUrl: string | null };
  members: AdminVersionMember[];
}

// 🗂️ Données tab (bot: admin-data.js DATASETS)
export interface AdminDataset {
  key: string;
  emoji: string;
  label: string;
  unit: string;
  count: number;
  listable: boolean;
  items: { id: string; line: string }[] | null;
  consequences: string | null;
  cascadeLabel: string | null;
  cascadeConsequences: string | null;
}

// 🛠️ Outils tab. Dates: recipes.importedAt in seconds, releases in ms.
export interface AdminTools {
  filters: { guild: string | null; realm: string | null };
  board: { hidden: number[]; onePerPlayer: boolean; perPage: number; minLevel: Record<string, number> };
  blocks: { key: string; title: string; skills: { skill: number; name: string }[] }[];
  perPageChoices: number[];
  recipes: { build: string; importedAt: number | null; recipes: number; items: number } | null;
  recipesSeen?: number; // recipes seen in the players' professions (recipes.json)
  wowhead: {
    cached: number;
    total: number;
    warming: boolean;
    // by kind: crafted items, enchants, patterns (sources), NPCs
    parts?: Record<'items' | 'spells' | 'patterns' | 'npcs', { cached: number; total: number }>;
  } | null;
  importing: boolean;
  releases: {
    channelId: string | null;
    mention: string;
    mentions: Record<string, string>;
    last: { title: string; at: number } | null;
    pending: { title: string; missing: string[]; since: number | null; stale: boolean }[];
    waitingBaseline?: boolean;
    error?: string | null;
  };
  battletagChannelId: string | null;
}

export interface AdminReleaseEntry {
  key: string;
  title: string;
  body: string;
  ready: boolean;
  missing: string[];
  announced: boolean;
}

export interface AdminChannel {
  id: string;
  name: string;
  parent: string | null;
  botCanWrite: boolean;
}

// --- Armurerie (GET /api/armory, /api/armory/<key>): gear, stats and talents sent by the addon ---
export interface ArmoryRow {
  key: string;
  name: string;
  class: string | null;
  level: number | null;
  userId: string | null;
  member: string | null;
  race: string | null;
  ilvl: number | null;
  spec: { name: string; split: string } | null;
  updatedAt: number | null; // s; null: the addon never sent this character's gear
}

export interface ArmoryList {
  characters: ArmoryRow[];
  me: string;
}

export interface ArmoryGear {
  slot: number; // 1 head … 19 tabard (game inventory slots)
  item: number;
  enchant: number;
  suffix: number;
  ilvl: number;
  quality: number | null;
}

export interface ArmoryTalent {
  spell: number | null;
  tier: number;
  column: number;
  rank: number;
  max: number;
  name: string;
}

export interface ArmoryItem {
  name: string;
  quality: number | null;
  icon: string;
  ilvl: number | null;
  enchant: string | null;
  lines: { left: TextPiece[]; right: TextPiece[] }[];
}

export interface ArmoryDetail extends ArmoryRow {
  gear: ArmoryGear[];
  stats: Record<string, number>;
  // links: the game's lines between talents ([tier, column] to [tier, column]), WoW Forever only
  talents: { name: string; points: number; talents: ArmoryTalent[]; links?: { from: [number, number]; to: [number, number] }[] }[];
  items: Record<string, ArmoryItem>; // by "item:enchant:suffix"
  spells: Record<string, { icon: string; lines: { left: TextPiece[]; right: TextPiece[] }[] }>;
  craftable: Record<string, { profession: string | null; level?: number | null; artisans: string[] }>;
  missing: string[]; // tooltips Wowhead has not given yet: ask again a moment later
}
