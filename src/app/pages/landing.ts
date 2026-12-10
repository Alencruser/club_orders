import { Component, inject, input } from '@angular/core';
import { ApiService } from '../core/api.service';
import { EditionService } from '../core/edition.service';
import { LocalImgPipe, TPipe, tk } from '../core/i18n';

// Guild Club's public home page (logged out, guild-club.tusmo.dev): what the bot and the site do, « Add to
// Discord » for server admins (bot invite, link given by the bot: GET /api/edition), « Log in » for players.
// Bagarre club keeps its simple login card (app.ts).

interface Feature {
  img: string; // a menu banner (English copy through localImg)
  title: string;
  text: string;
}

const FEATURES: Feature[] = [
  {
    img: '/nav/metiers.webp',
    title: tk('Tous les artisans de la guilde'),
    text: tk('L’addon lit les métiers de chacun en jeu : le Grimoire montre qui sait fabriquer quoi, avec les composants et où trouver les patrons.'),
  },
  {
    img: '/nav/commandes.webp',
    title: tk('Des commandes aux artisans'),
    text: tk('Commande un objet à un artisan en deux clics : il est prévenu sur Discord, et tu suis ta commande jusqu’à la livraison.'),
  },
  {
    img: '/nav/banque.webp',
    title: tk('La banque de guilde au clair'),
    text: tk('Qui dépose, qui retire, combien : le bilan de chacun, des objectifs à remplir ensemble, et un résumé dans un salon Discord.'),
  },
  {
    img: '/nav/hauts-faits.webp',
    title: tk('Hauts faits, titres et défis'),
    text: tk('Des titres à débloquer, des paliers fêtés sur Discord et des défis de guilde pour motiver tout le monde.'),
  },
  {
    img: '/nav/tableau-d-honneur.webp',
    title: tk('Le score de guilde'),
    text: tk('Un classement de l’entraide : commandes livrées, dons à la banque, coups de main… Ceux qui aident le plus sont à l’honneur.'),
  },
  {
    img: '/nav/armurerie.webp',
    title: tk('L’armurerie'),
    text: tk('La fiche de chaque perso de la guilde : niveau, équipement et talents, à jour à chaque connexion.'),
  },
];

const DISCORD: { icon: string; text: string }[] = [
  { icon: '⚔️', text: tk('Sorties de raid et de donjon : une carte d’inscription par rôle, et des rappels aux remplaçants.') },
  { icon: '💀', text: tk('Morts et level-ups postés dans un salon, avec les records de la guilde.') },
  { icon: '🌐', text: tk('Le bot parle français ou anglais, au choix de chaque serveur ; le site suit la langue de chaque joueur.') },
];

const STEPS: { title: string; text: string }[] = [
  { title: tk('Ajoute le bot'), text: tk('Avec le bouton « Ajouter à Discord », sur ton serveur (il faut la permission « Gérer le serveur »).') },
  { title: tk('Ton serveur est activé'), text: tk('Pendant la bêta, l’équipe active chaque serveur à la main ; le propriétaire reçoit un message dès que c’est fait.') },
  { title: tk('Configure en quelques minutes'), text: tk('Tape /setup sur Discord, choisis tes salons sur le site ; chaque joueur installe l’addon Wall of Shame Forever et le compagnon.') },
];

@Component({
  selector: 'app-landing',
  imports: [TPipe, LocalImgPipe],
  template: `
    <div class="landing">
      <section class="hero">
        <img class="hero-logo" src="/guild-club/logo-480.webp" alt="Guild Club" width="240" height="235" />
        <div class="hero-text">
          <h1>{{ 'Le bot Discord et le site de ta guilde WoW Forever' | t }}</h1>
          <p class="lead">
            {{ 'Artisans, commandes, banque de guilde, hauts faits et sorties : tout ce qui fait vivre une guilde, au même endroit, branché sur le jeu grâce à un addon.' | t }}
          </p>
          @if (error(); as e) {
            <p class="refused">{{ e | t }}</p>
          }
          <div class="cta">
            @if (edition.invite(); as invite) {
              <a class="btn gold big" [href]="invite" target="_blank" rel="noopener">➕ {{ 'Ajouter à Discord' | t }}</a>
            }
            <a class="btn discord big" [href]="api.loginUrl()">{{ 'Se connecter avec Discord' | t }}</a>
          </div>
          <p class="muted small">
            {{ '« Ajouter à Discord » : pour les admins de serveur. « Se connecter » : pour les joueurs d’un serveur qui utilise déjà Guild Club.' | t }}
          </p>
        </div>
      </section>

      <section class="features">
        @for (f of features; track f.img) {
          <article class="tooltip feature">
            <img [src]="f.img | localImg" alt="" loading="lazy" />
            <h2>{{ f.title | t }}</h2>
            <p>{{ f.text | t }}</p>
          </article>
        }
      </section>

      <section class="tooltip discord-side">
        <h2>💬 {{ 'Et sur Discord' | t }}</h2>
        <ul>
          @for (d of discord; track d.icon) {
            <li><span class="icon">{{ d.icon }}</span>{{ d.text | t }}</li>
          }
        </ul>
      </section>

      <section class="steps">
        <h2>{{ 'Comment ça marche' | t }}</h2>
        <ol>
          @for (s of steps; track s.title; let i = $index) {
            <li class="tooltip">
              <span class="num">{{ i + 1 }}</span>
              <h3>{{ s.title | t }}</h3>
              <p>{{ s.text | t }}</p>
            </li>
          }
        </ol>
      </section>

      <section class="tooltip price">
        <h2>💰 {{ '5 € par serveur, une seule fois' | t }}</h2>
        <p>{{ 'Pas d’abonnement : un paiement, et le bot reste sur ton serveur pour toujours, avec toutes ses mises à jour.' | t }}</p>
        @if (edition.invite(); as invite) {
          <a class="btn gold big" [href]="invite" target="_blank" rel="noopener">➕ {{ 'Ajouter à Discord' | t }}</a>
        }
      </section>
    </div>
  `,
  styles: `
    .landing {
      max-width: 1100px;
      margin: 0 auto;
      padding: 2rem 1rem 4rem;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 2.5rem;
    }
    .hero {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 2rem;
      align-items: center;
    }
    .hero-logo {
      width: 240px;
      height: auto;
      filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.7));
    }
    h1 {
      font-family: Cinzel, Georgia, serif;
      color: var(--gold);
      font-size: clamp(1.6rem, 3.5vw, 2.4rem);
      line-height: 1.2;
      margin: 0 0 0.8rem;
    }
    .lead {
      font-size: 1.1rem;
      line-height: 1.5;
      margin: 0 0 1.2rem;
    }
    .cta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      margin-bottom: 0.6rem;
    }
    .btn.big {
      font-size: 1.05rem;
      padding: 0.75rem 1.4rem;
      text-decoration: none;
      white-space: normal;
    }
    .btn.gold.big {
      color: #1a0f02;
      font-weight: 700;
    }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
      gap: 1.2rem;
    }
    .feature {
      padding: 1rem 1.2rem 1.2rem;
      img {
        width: 100%;
        height: auto;
        margin-bottom: 0.6rem;
      }
      h2 {
        font-size: 1.1rem;
        margin: 0 0 0.4rem;
        color: var(--gold);
      }
      p {
        margin: 0;
        line-height: 1.45;
      }
    }
    .discord-side {
      padding: 1.2rem 1.5rem;
      h2 {
        margin: 0 0 0.6rem;
        color: var(--gold);
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 0.5rem;
      }
      li {
        display: flex;
        gap: 0.6rem;
        align-items: baseline;
      }
      .icon {
        flex: none;
      }
    }
    .steps {
      h2 {
        text-align: center;
        font-family: Cinzel, Georgia, serif;
        color: var(--gold);
        margin: 0 0 1rem;
      }
      ol {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
        gap: 1.2rem;
      }
      li {
        position: relative;
        padding: 1.6rem 1.2rem 1.2rem;
      }
      .num {
        position: absolute;
        top: -0.9rem;
        left: 1rem;
        width: 2rem;
        height: 2rem;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--gold);
        color: #1a0606;
        font-weight: 700;
      }
      h3 {
        margin: 0 0 0.4rem;
      }
      p {
        margin: 0;
        line-height: 1.45;
      }
    }
    .price {
      text-align: center;
      padding: 1.6rem;
      h2 {
        font-family: Cinzel, Georgia, serif;
        color: var(--gold);
        margin: 0 0 0.5rem;
      }
      p {
        margin: 0 0 1rem;
      }
    }
    @media (max-width: 700px) {
      .hero {
        grid-template-columns: 1fr;
        text-align: center;
      }
      .hero-logo {
        width: 180px;
        margin: 0 auto;
      }
      .cta {
        justify-content: center;
      }
    }
  `,
})
export class LandingPage {
  protected edition = inject(EditionService);
  protected api = inject(ApiService);
  // refused Discord login (?login=…), French key from app.ts
  readonly error = input<string | null>(null);
  protected readonly features = FEATURES;
  protected readonly discord = DISCORD;
  protected readonly steps = STEPS;
}
