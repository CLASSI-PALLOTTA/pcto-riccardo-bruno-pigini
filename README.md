# Portfolio scolastico — Riccardo Bruno Pigini

Portfolio personale realizzato per il percorso di PCTO, classe quinta, indirizzo Informatica,
ITIS Marconi Pieralisi di Jesi.

**Sito online:** https://classi-pallotta.github.io/pcto-riccardo-bruno-pigini/

## Contenuti

- **Home**: presentazione e accesso rapido alle sezioni
- **Chi sono**: interessi e modo di affrontare le nuove esperienze
- **Percorso**: il percorso scolastico e l'esperienza di PCTO all'Ufficio Tecnico della scuola
- **Competenze**: programmazione, sviluppo web, database e reti
- **Progetti**: questo portfolio e JumpMania, un gioco in C# realizzato in gruppo
- **Curriculum**: versione web e PDF da scaricare

## Tecnologie

- HTML5, CSS e JavaScript vanilla, senza framework
- Modalità chiara e scura, layout adatto a computer e smartphone
- Nessun cookie, nessun sistema di statistica o servizio esterno: i font sono inclusi nel sito
- [Vite](https://vite.dev/) come strumento di sviluppo, per unire le parti comuni delle pagine e preparare la versione pubblicata

## Struttura del repository

| Percorso | Contenuto |
|---|---|
| `index.html`, `chi-sono/`, `percorso/`, `competenze/`, `progetti/`, `curriculum/`, `404.html` | Pagine del sito pubblicato |
| `css/style.css` | Fogli di stile del sito |
| `src/app.js` | JavaScript del sito |
| `fonts/`, `images/`, `documenti/` | Font, immagini, CV e presentazione del PCTO |
| `sorgente/` | Codice sorgente completo del sito (vedi `sorgente/README.md`) |
| `css/layout.css`, `css/variables.css`, `data/`, `docs/` | File del modello iniziale del repository |

## Aggiornare il sito

Nella cartella `sorgente/`:

```bash
npm install            # solo la prima volta
npm run pubblicazione  # crea la cartella pubblicazione/ con i file da copiare nella radice del repository
```

GitHub Pages pubblica il branch `main` dalla radice del repository.
