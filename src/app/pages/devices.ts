import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../core/api.service';
import { PairedDevice, PairingCode } from '../core/models';
import { SessionService } from '../core/session.service';
import { ToastService } from '../core/toast.service';
import { LocalImgPipe, TPipe, t } from '../core/i18n';

const COMPANION_RELEASES = 'https://github.com/Alencruser/wall-of-shame-forever/releases/latest';

// 🔗 Mon compagnon (/appareils, the address given by /compagnon on Discord): a 6-character code to type in
// the companion (10 minutes, once), and the player's paired PCs, each one can be cut (lost PC, sold PC).
// The bot only keeps fingerprints of the codes and of the companions' tokens (pairing.js).
@Component({
  selector: 'app-devices',
  imports: [DatePipe, TPipe, LocalImgPipe],
  template: `
    <div class="page-head">
      <h1 class="page-banner"><img [src]="'/titles/compagnon.webp' | localImg" [alt]="'Mon compagnon' | t" /></h1>
    </div>
    @if (!session.me()?.pairing) {
      <section class="tooltip">
        <p>{{ 'Le jumelage du compagnon n’est pas encore ouvert sur ce serveur.' | t }}</p>
      </section>
    } @else {
      <div class="two-cols">
        <section class="tooltip">
          <h2>{{ 'Jumeler un PC' | t }}</h2>
          @if (code(); as c) {
            <div class="pair-code">
              <span class="pair-code-text">{{ c.code }}</span>
              <button type="button" class="btn ghost" (click)="copy(c.code)">{{ 'Copier' | t }}</button>
            </div>
            <p class="small">
              {{ 'Valable encore' | t }} <b>{{ remaining() }}</b
              >{{ ', une seule fois. Tape-le dans le compagnon quand il te le demande.' | t }}
            </p>
          } @else {
            <p>{{ 'Un code à 6 caractères, à taper dans le compagnon. Il marche 10 minutes, une seule fois.' | t }}</p>
            <div class="admin-actions">
              <button type="button" class="btn gold" [disabled]="busy()" (click)="newCode()">{{ 'Obtenir un code' | t }}</button>
            </div>
          }

          <h2>{{ 'Mes appareils jumelés' | t }}</h2>
          @for (d of devices(); track d.id) {
            <div class="pair-device">
              <div>
                <b>💻 {{ d.name || ('PC sans nom' | t) }}</b>
                <div class="muted small">
                  {{ 'jumelé le {date}' | t: { date: (d.createdAt | date: 'd MMM y') } }} ·
                  {{ d.lastUsedAt ? ('utilisé {ago}' | t: { ago: ago(d.lastUsedAt) }) : ('jamais utilisé' | t) }}
                </div>
              </div>
              <button type="button" class="btn danger" [disabled]="busy()" (click)="revoke(d)">{{ 'Couper' | t }}</button>
            </div>
          } @empty {
            <p class="muted">{{ 'Aucun appareil jumelé pour l’instant.' | t }}</p>
          }
        </section>

        <aside class="tooltip">
          <h2>{{ 'Comment faire' | t }}</h2>
          <ol class="small">
            <li>
              {{ 'Installe ou mets à jour le' | t }}
              <a [href]="companionUrl()" target="_blank" rel="noopener">{{ 'compagnon' | t }}</a>
              {{ 'sur le PC où tu joues.' | t }}
            </li>
            <li>
              {{ 'Clique sur' | t }} <b>{{ 'Obtenir un code' | t }}</b> {{ '(ou tape' | t }} <b>/compagnon</b>
              {{ 'sur Discord).' | t }}
            </li>
            <li>{{ 'Tape le code dans le compagnon quand il te le demande.' | t }}</li>
            <li>{{ 'Ton PC apparaît dans la liste : c’est fini, le compagnon envoie à ton nom.' | t }}</li>
          </ol>
          <p class="small">
            {{ '🔒 Ne donne ton code à personne : il permet d’envoyer des événements à ton nom. PC perdu, vendu ou prêté :' | t }}
            <b>{{ 'Couper' | t }}</b>{{ ', il ne peut plus rien envoyer.' | t }}
          </p>
          <p class="small">
            {{ 'Ton battletag est appris tout seul au premier envoi du compagnon jumelé : pas besoin de le déclarer.' | t }}
          </p>
        </aside>
      </div>
    }
  `,
  styles: `
    .pair-code {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      margin: 0.4rem 0;
    }
    .pair-code-text {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: 0.15em;
      color: var(--gold);
    }
    .pair-device {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.5rem 0;
      border-bottom: 1px solid var(--border-soft);
    }
  `,
})
export class DevicesPage {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  protected session = inject(SessionService);

  protected code = signal<PairingCode | null>(null);
  protected devices = signal<PairedDevice[]>([]);
  protected busy = signal(false);
  private now = signal(Date.now());

  protected remaining = computed(() => {
    const ms = Math.max(0, (this.code()?.expiresAt ?? 0) - this.now());
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  protected companionUrl = computed(() => this.session.me()?.versions?.latest.companionUrl || COMPANION_RELEASES);

  constructor() {
    const tick = setInterval(() => {
      this.now.set(Date.now());
      const c = this.code();
      if (c && Date.now() >= c.expiresAt) {
        this.code.set(null);
        this.load(); // utilisé entre-temps ? le nouvel appareil apparaît
      }
    }, 1000);
    // un code qui vient de servir : la liste se met à jour toute seule
    const poll = setInterval(() => this.code() && this.load(), 5000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(tick);
      clearInterval(poll);
    });
    this.load();
  }

  protected async load() {
    if (!this.session.me()?.pairing) return;
    try {
      const before = this.devices().length;
      const list = await this.api.myDevices();
      this.devices.set(list);
      if (this.code() && list.length > before) {
        this.code.set(null);
        this.toast.ok(t('✅ Compagnon jumelé'));
      }
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    }
  }

  protected async newCode() {
    this.busy.set(true);
    try {
      this.code.set(await this.api.pairingCode());
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }

  protected copy(code: string) {
    navigator.clipboard?.writeText(code).then(
      () => this.toast.ok(t('📋 Code copié')),
      () => this.toast.error(t('❌ Copie impossible : recopie-le à la main')),
    );
  }

  protected async revoke(d: PairedDevice) {
    if (
      !confirm(
        t('Couper « {name} » ?\n\nCe PC ne pourra plus rien envoyer. Pour le réutiliser, il faudra le jumeler à nouveau.', {
          name: d.name || t('PC sans nom'),
        }),
      )
    )
      return;
    this.busy.set(true);
    try {
      await this.api.revokeMyDevice(d.id);
      this.toast.ok(t('✅ Appareil coupé'));
      await this.load();
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }

  protected ago(ms: number) {
    const min = Math.round((this.now() - ms) / 60000);
    if (min < 1) return t('à l’instant');
    if (min < 60) return t('il y a {n} min', { n: min });
    const h = Math.round(min / 60);
    if (h < 24) return t('il y a {n} h', { n: h });
    const d = Math.round(h / 24);
    return d === 1 ? t('hier') : t('il y a {n} jours', { n: d });
  }
}
