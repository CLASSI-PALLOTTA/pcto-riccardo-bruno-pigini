# Portfolio scolastico

Sito personale statico, multipagina, realizzato con **Vite + HTML + CSS + JavaScript** (senza framework).

## Comandi

```bash
npm install       # solo la prima volta
npm run dev       # sviluppo con anteprima live → http://localhost:5173/pcto-riccardo-bruno-pigini/
npm run build     # versione finale nella cartella dist/ (è il sito da pubblicare)
npm run preview   # anteprima della build → http://localhost:4173/pcto-riccardo-bruno-pigini/
npm run pdf:cv    # rigenera il CV in PDF da strumenti/cv/cv.html
npm run doc:pcto  # rigenera PDF e immagini delle slide del PCTO dal file PowerPoint pubblico
npm run img:og    # rigenera l'immagine di anteprima per i social (public/og-image.png)
npm run img:pcto  # rigenera la copertina della sezione PCTO (public/images/pcto/copertina.png)
npm run img:icone # rigenera le icone per smartphone (apple-touch-icon, icona-192, icona-512)
npm run pubblicazione # build + cartella pubblicazione/ da copiare nel repository GitHub
```

Gli ultimi comandi usano Edge o Chrome in modalità invisibile (si può indicare il percorso con la
variabile `BROWSER_PATH`).

## Struttura

```
index.html              Home (4 card verso le sezioni principali)
chi-sono/index.html     Chi sono
percorso/index.html     Il mio percorso scolastico + esperienza di PCTO (id="pcto")
competenze/index.html   Competenze
progetti/index.html     Progetti: portfolio, "Esplora il codice" (id="codice"), JumpMania (id="jumpmania")
curriculum/index.html   Curriculum in versione web + PDF da aprire e scaricare
404.html                Pagina "non trovata" (mostrata dall'hosting per gli indirizzi inesistenti)
public/                 File copiati così come sono
  documenti/curriculum/   CV in PDF
  documenti/pcto/         Presentazione PCTO (PDF da visualizzare + PowerPoint da scaricare, senza nomi)
  images/jumpmania/       Schermate di JumpMania
  images/pcto/            Copertina e le 15 slide del PCTO in immagine (sfogliabili nella pagina Percorso)
  images/portfolio/       Screenshot della Home
  og-image.png            Immagine di anteprima per social e app di messaggistica
  apple-touch-icon.png, icona-192.png, icona-512.png, site.webmanifest   Icone per la schermata Home degli smartphone
src/
  main.js               Punto di ingresso JavaScript (solo script: gli stili sono collegati nell'HTML)
  partials/             Parti HTML condivise: head, header, footer, cubo 3D
  scripts/              theme (modalità chiara/scura), nav, reveal (animazioni allo scroll), tilt, parallax, gallery
  styles/
    main.css            Punto di ingresso degli stili (importa font e tutti i file CSS)
    tokens.css          Colori, font, spaziature, ombre: il "design system"
    base.css            Reset e tipografia
    layout.css          Contenitori, sezioni, griglie
    components/         Header, pulsanti, card, scena 3D, immagini, galleria, footer, theme (pulsante e ritocchi scuri)
    sections/           Stili specifici delle pagine (hero, chi sono, percorso, competenze, progetti, curriculum)
    animations.css      Keyframes, comparsa allo scroll, transizioni di pagina
strumenti/              Non pubblicati
  cv/cv.html              Sorgente del CV in PDF
  pcto/pptx-in-pdf.mjs    Conversione PowerPoint → PDF + immagini delle slide
  pcto/copertina.html     Sorgente della copertina del PCTO
  icone/icona.html        Sorgente delle icone per smartphone (genera-icone.mjs)
  anteprima/og-image.html Sorgente dell'immagine di anteprima social
  browser.mjs, genera-pdf.mjs, genera-immagine.mjs   Funzioni comuni
  originali/              Copie dei materiali originali (escluse da git: contengono dati personali)
vite.config.js          Configurazione + plugin: partial, base di GitHub Pages, metadati SEO/social, robots.txt, sitemap, 404
```

## Note

- Nelle pagine HTML, `<!-- @include nome -->` inserisce il file `src/partials/nome.html`.
- Per aggiungere una pagina: crea `cartella/index.html` e aggiungi il nome all'elenco `pages` in `vite.config.js`.
- **Stili**: il CSS è collegato in `src/partials/head.html` con `<link rel="stylesheet">` e **non va importato
  da JavaScript**. Così il browser lo carica prima di mostrare la pagina e non compare mai la pagina
  "senza grafica" (FOUC), né in sviluppo né in produzione. I font principali sono precaricati nello stesso file.
- Animazioni allo scroll: aggiungi `data-reveal` a un elemento.
- Le animazioni rispettano l'impostazione di sistema "riduci movimento".
- **Galleria**: un contenitore con `data-gallery` e dei link `<a href="immagine.jpg"><img …></a>` apre le
  immagini ingrandite (frecce, scorrimento con il dito su smartphone, Esc per chiudere). I link con `hidden`
  fanno parte della galleria senza comparire nella pagina. Senza JavaScript i link aprono l'immagine.
- **SEO e anteprime social**: ogni pagina ha solo `<title>` e `<meta name="description">`; i tag Open Graph
  e Twitter vengono aggiunti in automatico durante la build. Link canonici, `og:url`, indirizzo completo
  dell'immagine e `sitemap.xml` usano l'indirizzo di GitHub Pages.
- **Pagina 404**: `dist/404.html` viene usata in automatico da GitHub Pages. In `npm run dev` e
  `npm run preview` gli indirizzi inesistenti mostrano già la 404.
- **Immagini**: lo spazio `.media` di Chi sono mostra una sagoma con "In aggiornamento" al posto della futura foto; un commento
  nell'HTML indica come sostituirlo con `<img>`.
- **Nuovi progetti**: in `progetti/index.html` c'è un modello commentato da copiare
  dentro il gruppo giusto (programmazione, database, reti).
- **Curriculum**: il contenuto è in due posti, la pagina `curriculum/index.html` e il sorgente del PDF
  `strumenti/cv/cv.html`. Dopo una modifica aggiornare entrambi ed eseguire `npm run pdf:cv`.
  Email per le candidature e foto: cercare "EMAIL" e "FOTO" nei commenti di `curriculum/index.html`.
  Le date del percorso sono ricostruite da informazioni certe (superiori dal 2021, meccanica 2025–2026,
  esami nell'estate 2026, quinta da settembre 2026): aggiungere solo date verificate.
- **Pagina del CV in PDF**: il foglio A4 ha overflow: hidden, quindi un testo troppo lungo verrebbe
  tagliato senza creare una seconda pagina. Dopo ogni modifica controllare che il PDF sia completo.
- **PCTO**: il file PowerPoint pubblico è una copia dell'originale in cui i nomi dei tecnici sono stati
  omessi (l'originale è in `strumenti/originali/`). PDF e immagini delle slide si ricavano da questa copia
  con `npm run doc:pcto`. La presentazione è il documento che descrive le attività svolte.
- **JumpMania**: le immagini sono catture delle finestre create dal codice originale del gioco; gli sfondi,
  il cubo del giocatore e i cuori delle vite, di provenienza non verificata, sono stati sostituiti solo nelle catture con grafiche
  disegnate apposta. Il codice sorgente originale non è stato modificato. Il file `.exe` e il codice
  sorgente non vengono pubblicati sul sito.
- **Privacy**: il sito non usa cookie, sistemi di statistica o servizi esterni; i font sono inclusi nel progetto.
  L'unico dato salvato nel browser (localStorage, chiave `tema`) è la scelta tra modalità chiara e scura.
- **Modalità chiara/scura**: pulsante nell'header (luna/sole), chiara di default. I colori scuri sono in
  `tokens.css` sotto `:root[data-theme='dark']`; i ritocchi specifici in `components/theme.css`. Lo script in
  `src/partials/head.html` applica il tema salvato prima del primo disegno, quindi non c'è nessun lampo di colore.
  Per nuovi elementi usare i token (`var(--color-…)`) e non colori scritti a mano, così si adattano da soli.
- **Repository GitHub**: il pulsante in `progetti/index.html` ("REPOSITORY GITHUB") porta al repository ufficiale.
- **Parti ancora da completare**: sono indicate con l'etichetta `<span class="status">In aggiornamento</span>`
  (foto in Chi sono, Contatti/email nel CV, gruppi di progetti ancora vuoti).
  Quando il contenuto è pronto, basta sostituire l'etichetta con il contenuto vero.

## Pubblicazione su GitHub Pages

Repository: `CLASSI-PALLOTTA/pcto-riccardo-bruno-pigini` → https://classi-pallotta.github.io/pcto-riccardo-bruno-pigini/

- Il sito è servito nella sottocartella `/pcto-riccardo-bruno-pigini/`: in `vite.config.js` `BASE` vale così
  e il plugin `baseLinks()` aggiunge il prefisso a tutti i link scritti con `/` nell'HTML (nelle pagine si
  continua a scrivere `/percorso/`, `/images/…`). Per provare il sito alla radice: `$env:BASE_PATH = "/"`.
- GitHub Pages pubblica il branch `main` così com'è (senza eseguire Vite): nel repository va caricato
  il sito compilato. `npm run pubblicazione` esegue la build e prepara la cartella `pubblicazione/` da copiare
  nella radice del repository: sito compilato, `README.md` del repository (da `strumenti/repository/README.md`)
  e `sorgente/` con il codice sorgente (senza `node_modules`, `dist` e `strumenti/originali`). I file del modello
  del professore (`css/layout.css`, `css/variables.css`, `data/`, `docs/`) non vengono toccati.
- La build è volutamente non compressa e ordinata come il template del professore: `index.html` (HTML5), `css/style.css`, `src/app.js` (JavaScript vanilla).
- `public/.nojekyll` (copiato in `dist/`) dice a GitHub Pages di non elaborare il sito con Jekyll.
- `site.webmanifest` usa percorsi relativi, quindi funziona in qualsiasi sottocartella.