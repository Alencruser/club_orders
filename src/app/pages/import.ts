import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AddonImportComponent } from '../shared/addon-import';
import { LocalImgPipe, TPipe } from '../core/i18n';

// 📤 Importer mon addon: a player who doesn't want the companion sends his addon's file by hand, and his
// characters' professions and recipes enter the Grimoire (orders can be placed with him). Loaded on demand.
@Component({
  selector: 'app-import',
  imports: [AddonImportComponent, RouterLink, TPipe, LocalImgPipe],
  template: `
    <div class="page-head">
      <h1 class="page-banner"><img [src]="'/titles/importer.webp' | localImg" [alt]="'Importer mon addon' | t" /></h1>
    </div>
    <div class="two-cols">
      <section class="tooltip">
        <h2>{{ 'Ton fichier' | t }}</h2>
        <app-addon-import />
      </section>
      <aside class="tooltip">
        <h2>{{ 'Comment faire' | t }}</h2>
        <ol class="small">
          <li>
            {{ 'En jeu, connecte-toi avec l’addon (il relève ton équipement et tes talents pour l’Armurerie), puis ouvre' | t }}
            <b>{{ 'une fois chaque fenêtre de métier' | t }}</b> {{ '(il lit tes recettes à ce moment-là).' | t }}
          </li>
          <li>{{ 'Tape' | t }} <b>/reload</b> {{ '(ou déconnecte-toi) : le jeu écrit le fichier.' | t }}</li>
          <li>
            {{ 'Le fichier est dans le dossier' | t }} <b>SavedVariables</b>
            {{ 'de ton compte. Sur Windows, avec l’installation par défaut, son chemin complet est :' | t }}
            <div class="ai-path small">
              C:\\Program Files (x86)\\World of Warcraft\\_forever_\\WTF\\Account\\<b>{{ 'TON_COMPTE' | t }}</b>\\SavedVariables\\WallOfShameForever.lua
            </div>
          </li>
          <li>{{ 'Choisis ce fichier ici, vérifie ce que le site a trouvé, puis' | t }} <b>{{ 'Enregistrer' | t }}</b>.</li>
        </ol>

        <details class="small ai-help">
          <summary>{{ '❓ Je ne trouve pas le fichier' | t }}</summary>
          <ul>
            <li>
              <b>{{ 'TON_COMPTE' | t }}</b> {{ 'est un dossier au nom en chiffres, par exemple' | t }} <code>123456789#1</code>
              {{ '(ce n’est pas ton pseudo ni ton battletag). Si tu en vois plusieurs, prends celui qui contient un dossier SavedVariables avec WallOfShameForever.lua.' | t }}
            </li>
            <li>
              {{ 'Jeu installé ailleurs (autre disque, autre dossier) : dans l’application' | t }} <b>Battle.net</b
              >{{ ', choisis WoW, clique sur la roue ⚙️ à côté de « Jouer », puis' | t }}
              <b>{{ 'Afficher dans l’explorateur' | t }}</b>. {{ 'Tu arrives dans le dossier World of Warcraft : ouvre ensuite' | t }}
              <code>_forever_\\WTF\\Account\\{{ 'TON_COMPTE' | t }}\\SavedVariables</code>.
            </li>
            <li>
              {{ 'Pour aller plus vite : colle' | t }}
              <code>C:\\Program Files (x86)\\World of Warcraft\\_forever_\\WTF\\Account</code>
              {{ 'dans la barre d’adresse de l’explorateur Windows, Entrée, puis ouvre ton dossier de compte et SavedVariables.' | t }}
            </li>
            <li>
              {{ 'Sur' | t }} <b>Mac</b>{{ ' :' | t }}
              <code>/Applications/World of Warcraft/_forever_/WTF/Account/{{ 'TON_COMPTE' | t }}/SavedVariables/WallOfShameForever.lua</code>
            </li>
            <li>
              {{ 'Pas de fichier WallOfShameForever.lua ? L’addon n’a encore rien écrit : connecte-toi en jeu avec l’addon activé, ouvre tes fenêtres de métier, puis' | t }}
              <b>/reload</b>.
            </li>
            <li>
              {{ 'Attention à prendre celui de' | t }} <b>SavedVariables</b>{{ ', pas celui du dossier de l’addon' | t }}
              (Interface\\AddOns){{ ' : le site te le dira si ce n’est pas le bon.' | t }}
            </li>
          </ul>
        </details>
        <p class="small">
          {{ '🔒 Seuls tes métiers, tes recettes, ton équipement, tes talents et ton battletag sont envoyés. Le reste du fichier ne quitte pas ton PC.' | t }}
        </p>
        <p class="small">
          {{ '🔗 Tes persos sont reliés à ton compte à l’enregistrement, et ton battletag aussi si tu n’en as pas encore. Ce qui est déjà à jour n’est pas réenregistré.' | t }}
        </p>
        <p class="small">
          {{ '🔁 Nouvelles recettes, nouvel équipement ? Refais l’import : le Grimoire et l’Armurerie ne sont à jour qu’à ce moment-là. Avec le compagnon, c’est automatique. Tes commandes, tu les vois dans' | t }}
          <a routerLink="/atelier">{{ 'Mon atelier' | t }}</a>{{ ', même sans compagnon.' | t }}
        </p>
      </aside>
    </div>
  `,
  styles: `
    .ai-path {
      font-family: monospace;
      overflow-wrap: anywhere;
      background: rgba(0, 0, 0, 0.35);
      padding: 0.3rem 0.5rem;
      border-radius: 4px;
      margin-top: 0.2rem;
    }
    ol li {
      margin-bottom: 0.4rem;
    }
    .ai-help {
      margin: 0.6rem 0;
      summary {
        cursor: pointer;
        font-weight: bold;
      }
      li {
        margin: 0.35rem 0;
      }
      code {
        overflow-wrap: anywhere;
      }
    }
  `,
})
export class ImportPage {}
