import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService, errorText } from '../core/api.service';
import { OrdersService } from '../core/orders.service';
import { HomeData, HomeEvent, HomePerson } from '../core/models';
import { AvatarComponent, MoneyComponent, duration, frDate, liveRefresh } from '../shared/guild-ui';
import { SecretSantaCardComponent } from '../shared/secret-santa-card';
import { classColor } from '../shared/ui';
import { ToastService } from '../core/toast.service';
import { TPipe, locale, t, tk } from '../core/i18n';

const RARITY: Record<string, string> = {
  common: tk('commun'),
  rare: tk('rare'),
  epic: tk('épique'),
  legendary: tk('légendaire'),
};

// Home: the club at a glance (welcome, bank goal, challenge, the week), the news feed, my orders and
// workshop, my next achievements, upcoming outings, latest versions, how to start, the members.
@Component({
  selector: 'app-home',
  imports: [RouterLink, AvatarComponent, MoneyComponent, SecretSantaCardComponent, TPipe],
  template: `
    @if (error(); as e) {
      <p class="refused">{{ e }}</p>
    }
    @if (data(); as d) {
      <section class="tooltip home-hero">
        <img class="home-logo" src="/bagarre-club.webp" alt="" />
        <div class="grow">
          <h2>{{ 'Salut {name} !' | t: { name: d.me.name } }}</h2>
          <p class="home-titles">
            @for (t of myTitles(); track t) {
              <span class="chip">{{ t }}</span>
            } @empty {
              <span class="muted"
                >{{ 'Pas encore de titre : un dépôt, un suivi ou une commande livrée, et ça vient.' | t }}</span
              >
            }
          </p>
          <a routerLink="/hauts-faits" class="home-trophies"
            >🏆 {{ '{n} / {total} hauts faits' | t: { n: d.me.trophies, total: d.me.trophiesTotal } }}</a
          >
        </div>
      </section>

      <div class="home-top" [class.with-santa]="d.secretSanta">
        <a routerLink="/banque" class="tooltip home-card">
          <h4>💰 {{ 'Objectif de la banque' | t }}</h4>
          @if (d.bank.money !== null) {
            <p class="home-big">
              <app-money [copper]="d.bank.money" /> / <app-money [copper]="d.bank.goal" />
            </p>
            <span class="home-bar"><span [style.width.%]="goalShare()"></span></span>
            <p class="muted small">
              {{ goalShare() }} %
              @for (m of d.bank.milestones; track m.percent) {
                @if (m.percent < 100) {
                  {{ m.at ? '💰' : '🔒' }}
                }
              }
            </p>
          } @else {
            <p class="muted">{{ 'Pas encore de lecture de la banque.' | t }}</p>
          }
        </a>

        @if (d.secretSanta; as santa) {
          <!-- 🎅 Secret Santa : à la place du défi, pour les participants -->
          <section class="tooltip home-santa">
            @defer {
              <app-secret-santa-card [data]="santa" />
            } @placeholder {
              <img src="/secret-santa.webp" alt="Le Secret Santa du Bagarre Club" style="width: 100%; border-radius: 8px" />
            }
          </section>
        } @else {
        <a routerLink="/defis" class="tooltip home-card">
          <h4>⚔️ {{ 'Défi de guilde' | t }}</h4>
          @if (d.challenges[0]; as c) {
            <p class="home-big">{{ c.title }}</p>
            <span class="home-bar"
              ><span [style.width.%]="challengeShare(c.progress, c.target)"></span
            ></span>
            <p class="muted small">
              {{ challengeShare(c.progress, c.target) }} % ·
              {{
                c.status === 'upcoming'
                  ? ('commence le {date}' | t: { date: date(c.start) })
                  : ('jusqu’au {date}' | t: { date: date(c.end - 1) })
              }}
              @if (c.reward) {
                · 🎁 {{ c.reward }}
              }
            </p>
          } @else {
            <p class="muted">{{ 'Aucun défi en cours.' | t }}</p>
          }
        </a>
        }

        <a routerLink="/hauts-faits" class="tooltip home-card">
          <h4>🏛️ {{ 'Cette semaine' | t }}</h4>
          <p class="muted small">{{ 'Fin dans {time}' | t: { time: left(d.season.end) } }}</p>
          <div class="home-leaders">
            <span>👑 {{ d.season.bank?.name ?? '—' }}</span>
            <span>🚶 {{ d.season.follow?.name ?? '—' }}</span>
            <span>⚒️ {{ d.season.craft?.name ?? '—' }}</span>
          </div>
        </a>
      </div>

      <div class="home-grid">
        <div class="home-main">
          <section class="tooltip home-feed">
            <h2>{{ 'Dans la guilde' | t }}</h2>
            <ul>
              @for (e of d.feed; track e.id) {
                <li [class]="'feed-' + e.type">
                  <span class="feed-icon">{{ icon(e) }}</span>
                  <span class="grow">
                    @switch (e.type) {
                      @case ('achievement') {
                        <b>{{ person(e) }}</b> {{ 'débloque' | t }}
                        <b class="r-{{ e.rarity }}">{{ e.title }}</b>
                        <span class="muted small">{{ rarity(e.rarity) }}</span>
                      }
                      @case ('title') {
                        <b>{{ person(e) }}</b> {{ 'devient' | t }} <b class="gold">{{ e.title }}</b>
                      }
                      @case ('level') {
                        <b [style.color]="color(e.class)">{{ e.name }}</b> {{ 'passe niveau' | t }}
                        <b>{{ e.level }}</b>
                        @if (e.zone) {
                          <span class="muted small">· {{ e.zone }}</span>
                        }
                      }
                      @case ('death') {
                        <b [style.color]="color(e.class)">{{ e.name }}</b>
                        @if (e.level) {
                          <span class="muted small">({{ 'niv. {level}' | t: { level: e.level } }})</span>
                        }
                        @if (e.killer) {
                          {{ 'est mort face à' | t }} <b>{{ e.killer }}</b>
                        } @else {
                          {{ 'est mort' | t }}
                        }
                        @if (e.zone) {
                          <span class="muted small">· {{ e.zone }}</span>
                        }
                      }
                      @case ('duel') {
                        <b [style.color]="color(e.class)">{{ e.name }}</b> {{ 'bat' | t }}
                        <b>{{ e.opponent }}</b> {{ 'en duel' | t }}
                      }
                      @case ('kill') {
                        <b [style.color]="color(e.class)">{{ e.name }}</b>
                        {{
                          e.opponent && e.opponent !== '?'
                            ? ('achève {name}' | t: { name: e.opponent })
                            : ('porte un coup fatal' | t)
                        }}
                      }
                      @case ('deposit') {
                        <b>{{ person(e) }}</b> {{ 'dépose' | t }} <app-money [copper]="e.copper ?? 0" />
                        {{ 'à la banque' | t }}
                      }
                      @case ('milestone') {
                        {{ 'Palier' | t }} <b>{{ e.percent }} %</b> {{ 'de l’objectif de la banque atteint' | t }}
                      }
                      @case ('season') {
                        {{ 'Fin de la semaine du {date} :' | t: { date: date(e.start ?? 0) } }} 👑
                        {{ e.bank?.name ?? '—' }} · 🚶 {{ e.follow?.name ?? '—' }} · ⚒️
                        {{ e.craft?.name ?? '—' }}
                      }
                      @case ('challenge') {
                        {{ 'Défi réussi :' | t }} <b>{{ e.title }}</b>
                      }
                    }
                  </span>
                  <span class="muted small feed-when">{{ ago(e.at) }}</span>
                </li>
              } @empty {
                <li class="muted">
                  {{ 'Rien pour l’instant : les prochains exploits de la guilde s’afficheront ici.' | t }}
                </li>
              }
            </ul>
          </section>
          <section class="tooltip home-members">
            <h2>{{ 'Les membres ({n})' | t: { n: d.members.length } }}</h2>
            <div class="members-grid">
              @for (m of d.members; track m.userId) {
                <div class="member">
                  <app-avatar [src]="m.avatar" [name]="m.name" [size]="32" />
                  <div class="grow">
                    <b>{{ m.name }}</b>
                    <span class="member-chars">
                      @for (c of m.characters.slice(0, 3); track c.name) {
                        <span [style.color]="color(c.class)">{{ c.name }} {{ c.level }}</span>
                      } @empty {
                        <span class="muted small">{{ 'aucun perso connu' | t }}</span>
                      }
                    </span>
                  </div>
                </div>
              }
            </div>
          </section>
        </div>

        <aside class="home-side">
          <a routerLink="/commandes" class="tooltip home-card">
            <h4>📦 {{ 'Mes commandes' | t }}</h4>
            <p>
              <b>{{ orders.placedPending().length }}</b> {{ 'en attente' | t }}
              @if (ready(); as r) {
                · <b class="ok">{{ r }}</b> {{ 'prête(s) à récupérer' | t }}
              }
            </p>
          </a>
          <a routerLink="/atelier" class="tooltip home-card">
            <h4>⚒️ {{ 'Mon atelier' | t }}</h4>
            <p>
              <b>{{ orders.receivedPending().length }}</b> {{ 'à faire' | t }}
              @if (fresh()) {
                · <span class="fresh">🔥 {{ '{n} nouvelle(s)' | t: { n: fresh() } }}</span>
              }
            </p>
          </a>

          @if (d.me.next.length) {
            <section class="tooltip">
              <h4>🎯 {{ 'Mes prochains hauts faits' | t }}</h4>
              @for (n of d.me.next; track n.id) {
                <div class="home-next">
                  <span
                    >{{ n.name }} <span class="muted small">{{ n.desc }}</span></span
                  >
                  <span class="home-bar"><span [style.width.%]="n.share * 100"></span></span>
                </div>
              }
            </section>
          }

          <section class="tooltip">
            <h4>📅 {{ 'Sorties à venir' | t }}</h4>
            @for (a of d.activities; track a.id) {
              <div class="home-activity">
                <span
                  >{{ a.emoji }} <b>{{ a.title || a.label }}</b></span
                >
                <span class="muted small"
                  >{{ when(a.at) }} · {{ '{n} inscrit(s)' | t: { n: a.members } }} ·
                  {{ 'par {name}' | t: { name: a.organizer.name } }}</span
                >
              </div>
            } @empty {
              <p class="muted small">
                {{ 'Aucune sortie prévue. Lance-en une avec' | t }} <code>/activite</code>
                {{ 'sur Discord.' | t }}
              </p>
            }
          </section>

          @if (d.versions; as v) {
            <section class="tooltip">
              <h4>🧩 {{ 'Dernières versions' | t }}</h4>
              @if (v.addon) {
                <p>
                  Addon <b>v{{ v.addon.version }}</b> ·
                  <a [href]="v.curseforge" target="_blank" rel="noopener">CurseForge</a>
                </p>
              }
              @if (v.companion; as c) {
                <p>
                  {{ 'Compagnon' | t }} <b>{{ c.version }}</b> ·
                  @if (c.windows) {
                    <a [href]="c.windows">Windows</a>
                  }
                  @if (c.mac) {
                    · <a [href]="c.mac">Mac</a>
                  }
                  @if (c.macIntel) {
                    · <a [href]="c.macIntel">Mac Intel</a>
                  }
                </p>
              }
            </section>
          }

          @if (d.me.characters.length) {
            <section class="tooltip home-mychars">
              <h4>🧝 {{ 'Mes persos' | t }}</h4>
              <ul>
                @for (c of d.me.characters; track c.name + c.realm) {
                  <li>
                    <span class="grow">
                      <b [style.color]="color(c.class)">{{ c.name }}</b>
                      <span class="muted small">{{ c.realm }} · {{ 'niv. {level}' | t: { level: c.level } }}</span>
                    </span>
                    <button
                      type="button"
                      class="btn ghost"
                      [title]="forgetTitle"
                      [disabled]="forgetting() === c.name"
                      (click)="forget(c)"
                    >
                      🗑️
                    </button>
                  </li>
                }
              </ul>
              <p class="muted small">🗑️ {{ ': un perso supprimé en jeu, retiré pour de bon.' | t }}</p>
            </section>
          }

          <section class="tooltip">
            <h4>🚀 {{ 'Bien démarrer' | t }}</h4>
            <ol class="home-steps">
              <li>{{ 'Installe l’addon' | t }} <b>Wall of Shame Forever</b> {{ 'depuis CurseForge' | t }}</li>
              <li>
                {{ 'Installe le' | t }} <b>{{ 'compagnon' | t }}</b>
                {{ '(lien ci-dessus) et laisse-le tourner pendant que tu joues' | t }}
              </li>
              <li>
                {{ 'Ajoute ton' | t }} <b>battletag</b>
                {{ 'dans le salon de l’annuaire sur Discord : tes persos sont reliés à ton compte' | t }}
              </li>
            </ol>
            <p class="muted small">
              {{ 'Sur Discord :' | t }} <code>/banque</code> · <code>/suivi</code> · <code>/artisan</code> ·
              <code>/activite</code>
            </p>
          </section>
        </aside>
      </div>
    } @else if (!error()) {
      <p class="center muted">{{ 'Ouverture de la taverne…' | t }}</p>
    }
  `,
})
export class HomePage {
  private api = inject(ApiService);
  private router = inject(Router);
  protected orders = inject(OrdersService);
  private toast = inject(ToastService);
  readonly forgetting = signal<string | null>(null);
  readonly forgetTitle = t('Supprimé en jeu ? Le retirer pour de bon (l\'addon ne le fera plus revenir)');

  readonly data = signal<HomeData | null>(null);
  readonly error = signal<string | null>(null);
  readonly date = frDate;

  readonly myTitles = computed(() => {
    const t = this.data()?.me.titles ?? {};
    return [t.bank, t.follow, t.craft].filter((x): x is string => Boolean(x));
  });
  readonly goalShare = computed(() => {
    const b = this.data()?.bank;
    return b?.money ? Math.min(100, Math.floor((100 * b.money) / b.goal)) : 0;
  });
  // placed orders done in the last 7 days: ready to pick up
  readonly ready = computed(() => this.orders.placedReady().length);
  readonly fresh = computed(
    () => this.orders.receivedPending().filter((o) => Date.now() - o.createdAt < 86400000).length,
  );

  async forget(c: { name: string; realm: string }) {
    if (
      !confirm(
        t(
          'Supprimer {name} pour de bon ?\n\nÀ faire seulement si ce perso a été supprimé en jeu : il disparaît de l\'annuaire et des métiers, et l\'addon ne le fera plus revenir. Un admin peut le rétablir.',
          { name: c.name },
        ),
      )
    )
      return;
    this.forgetting.set(c.name);
    try {
      await this.api.forgetMyCharacter(c.name, c.realm);
      this.toast.ok(t('🗑️ {name} supprimé pour de bon.', { name: c.name }));
      this.load();
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.forgetting.set(null);
    }
  }

  constructor() {
    // old links to the grimoire (/?metier=…): it moved to /metiers (formerly /grimoire)
    if (new URLSearchParams(location.search).has('metier')) {
      this.router.navigate(['/metiers'], { queryParamsHandling: 'preserve', replaceUrl: true });
      return;
    }
    this.load();
    for (const event of ['feed', 'bank', 'achievements', 'follow'])
      liveRefresh(event, () => this.load());
  }

  load() {
    this.api
      .home()
      .then((d) => {
        this.data.set(d);
        this.error.set(null);
      })
      .catch((err) => this.error.set(t('Accueil indisponible : {error}', { error: errorText(err) })));
  }

  challengeShare(progress: number, target: number) {
    return Math.min(100, Math.floor((100 * progress) / (target || 1)));
  }
  person(e: HomeEvent) {
    return (e.player as HomePerson | undefined)?.name ?? e.name ?? '?';
  }
  color(cls?: string | null) {
    return classColor(cls);
  }
  rarity(r?: string) {
    const label = RARITY[r ?? ''];
    return label ? t(label) : (r ?? '');
  }
  icon(e: HomeEvent) {
    return (
      {
        achievement: '🏆',
        title: '🎖️',
        level: '⬆️',
        death: '💀',
        duel: '⚔️',
        kill: '🗡️',
        deposit: '💰',
        milestone: '🗝️',
        season: '🏛️',
        challenge: '✅',
      }[e.type] ?? '•'
    );
  }
  ago(at: number) {
    const s = Math.max(0, Math.floor(Date.now() / 1000) - at);
    if (s < 60) return t('à l’instant');
    if (s < 3600) return t('il y a {n} min', { n: Math.floor(s / 60) });
    if (s < 86400) return t('il y a {n} h', { n: Math.floor(s / 3600) });
    return t('il y a {n} j', { n: Math.floor(s / 86400) });
  }
  left(end: number) {
    const s = Math.max(0, end - Math.floor(Date.now() / 1000));
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    return d ? t('{d} j {h} h', { d, h }) : duration(s);
  }
  when(at: number) {
    return new Date(at * 1000).toLocaleString(locale(), {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
