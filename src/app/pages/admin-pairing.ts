import { Component, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../core/api.service';
import { AdminCompanions, PairedDevice } from '../core/models';
import { ToastService } from '../core/toast.service';
import { t, TPipe } from '../core/i18n';

// 🔗 Jumelage tab of /admin (pages/admin.ts): the guild's shared swf1. code (open or cut), the directory's
// players not paired yet, and the paired ones with their PCs (cut one). Bot: pairing.js, admin-web.js.
@Component({
  selector: 'app-admin-pairing',
  imports: [TPipe],
  template: `
    @if (view(); as v) {
      @if (!v.available) {
        <section class="tooltip admin-card">
          <p>{{ 'Le jumelage n’est possible qu’avec la base PostgreSQL : le bot tourne encore sur ses fichiers JSON.' | t }}</p>
        </section>
      } @else {
        <div class="admin-grid">
          <section class="tooltip admin-card wide">
            <h2>{{ 'Code de guilde partagé (swf1.)' | t }}</h2>
            <p>
              {{ v.sharedKey ? ('🟢 Ouvert' | t) : ('🔴 Coupé' | t) }} ·
              {{ '{paired} jumelé(s) sur {total} joueur(s)' | t: { paired: v.paired?.length ?? 0, total: (v.paired?.length ?? 0) + (v.unpaired?.length ?? 0) } }}
            </p>
            <div class="admin-actions">
              @if (v.sharedKey) {
                <button type="button" class="btn danger" [disabled]="busy()" (click)="setShared(false)">{{ 'Couper le code partagé' | t }}</button>
              } @else {
                <button type="button" class="btn" [disabled]="busy()" (click)="setShared(true)">{{ 'Rouvrir le code partagé' | t }}</button>
              }
            </div>
            <p class="muted small">
              {{ 'Ouvert : les compagnons qui ont le code des infos de guilde envoient encore, sans dire qui ils sont.' | t }}
              {{ 'Coupé : seuls les compagnons jumelés envoient (les autres affichent « code de guilde coupé »).' | t }}
            </p>
          </section>

          <section class="tooltip admin-card">
            <h2>{{ 'Pas encore jumelés ({n})' | t: { n: v.unpaired?.length ?? 0 } }}</h2>
            @for (p of v.unpaired; track p.userId) {
              <div>{{ p.name }} <span class="muted small">· {{ p.battletag }}</span></div>
            } @empty {
              <p class="admin-ok">✅ {{ 'Tout le monde est jumelé' | t }}</p>
            }
            <p class="muted small">{{ 'Ils jumellent leur compagnon avec /compagnon sur Discord ou la page 🔗 Mon compagnon.' | t }}</p>
          </section>

          <section class="tooltip admin-card">
            <h2>{{ 'Jumelés ({n})' | t: { n: v.paired?.length ?? 0 } }}</h2>
            @for (p of v.paired; track p.userId) {
              <div class="pair-member">
                <b>{{ p.name }}</b>
                @for (d of p.devices; track d.id) {
                  <div class="pair-device">
                    <span>
                      💻 {{ d.name || ('PC sans nom' | t) }}
                      <span class="muted small">· {{ d.lastUsedAt ? ('utilisé {ago}' | t: { ago: ago(d.lastUsedAt) }) : ('jamais utilisé' | t) }}</span>
                    </span>
                    <button type="button" class="btn danger" [disabled]="busy()" (click)="revoke(p.name, d)">{{ 'Couper' | t }}</button>
                  </div>
                }
              </div>
            } @empty {
              <p class="muted">{{ 'Personne n’est encore jumelé.' | t }}</p>
            }
          </section>
        </div>
      }
    }
  `,
  styles: `
    .pair-member {
      padding: 0.4rem 0;
      border-bottom: 1px solid var(--border-soft);
    }
    .pair-device {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.8rem;
      padding: 0.2rem 0 0.2rem 0.8rem;
    }
  `,
})
export class AdminPairingComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  protected view = signal<AdminCompanions | null>(null);
  protected busy = signal(false);

  constructor() {
    this.load();
  }

  private async load() {
    try {
      this.view.set(await this.api.adminCompanions());
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    }
  }

  private async act(action: () => Promise<AdminCompanions>, done: string) {
    this.busy.set(true);
    try {
      this.view.set({ ...(await action()), available: true }); // the actions answer without « available »
      this.toast.ok(done);
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }

  protected setShared(enabled: boolean) {
    const unpaired = this.view()?.unpaired?.length ?? 0;
    if (!enabled) {
      const warn = unpaired ? '\n\n⚠️ ' + t('{n} joueur(s) ne sont pas encore jumelés : leurs compagnons n’enverront plus rien.', { n: unpaired }) : '';
      if (!confirm(t('Couper le code de guilde partagé ?') + '\n\n' + t('Seuls les compagnons jumelés pourront encore envoyer.') + warn)) return;
    }
    this.act(() => this.api.adminSetSharedKey(enabled), enabled ? t('✅ Code partagé rouvert') : t('✅ Code partagé coupé'));
  }

  protected revoke(name: string, d: PairedDevice) {
    const device = d.name || t('PC sans nom');
    if (!confirm(t('Couper « {device} » de {name} ?', { device, name }) + '\n\n' + t('Ce PC ne pourra plus rien envoyer ; {name} devra le jumeler à nouveau.', { name }))) return;
    this.act(() => this.api.adminRevokeDevice(d.id), t('✅ Appareil coupé'));
  }

  protected ago(ms: number) {
    const min = Math.round((Date.now() - ms) / 60000);
    if (min < 1) return t('à l’instant');
    if (min < 60) return t('il y a {n} min', { n: min });
    const h = Math.round(min / 60);
    if (h < 24) return t('il y a {n} h', { n: h });
    const d = Math.round(h / 24);
    return d === 1 ? t('hier') : t('il y a {n} jours', { n: d });
  }
}
