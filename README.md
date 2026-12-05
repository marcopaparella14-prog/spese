# Spese: messa online in 10 minuti

Hai tre file:

- `index.html`: il sito (nessun dato dentro, lo prende dal tuo foglio)
- `Code.gs`: lo script che collega il sito al foglio Google
- `anteprima.html`: non è in questo repository perché contiene dati personali

## 1. Prepara il foglio

Serve il file in formato **Google Sheets**. Se lavori già su Google Sheets, usa quello. Se hai solo l'Excel: caricalo su Drive, aprilo e scegli *File → Salva come Google Sheets*.

## 2. Aggiungi lo script

1. Nel foglio: *Estensioni → Apps Script*.
2. Cancella il codice presente e incolla tutto `Code.gs`.
3. In cima cambia `SECRET_KEY` con una chiave lunga e casuale (es. 25 caratteri). La userai anche nel sito.
4. *Distribuisci → Nuova distribuzione → tipo "App web"*:
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
5. Autorizza l'accesso quando richiesto (compare un avviso "app non verificata": *Avanzate → Vai a…*).
6. Copia l'indirizzo che finisce con `/exec`.

## 3. Pubblica il sito

Il modo più semplice è **Netlify Drop** (app.netlify.com/drop): crea una cartella (es. `spese`) con dentro solo `index.html`, trascinala sulla pagina e ottieni un indirizzo da aprire da iPhone e PC. Senza account il sito resta protetto da una password temporanea finché non lo "rivendichi" accedendo o registrandoti (gratis): fallo subito, così l'indirizzo resta tuo. In alternativa usa **GitHub Pages** (vedi sotto).

## 4. Collega sito e foglio

1. Apri il sito → *Altro* (iPhone) o *Impostazioni* (PC).
2. Incolla l'indirizzo `/exec` e la chiave segreta → *Collega*.
3. Su iPhone: Safari → *Condividi → Aggiungi alla schermata Home*.

## Come si comporta

- Ogni spesa aggiunta, modificata o eliminata dal sito finisce subito nel foglio del mese giusto (es. `Dic26`), nelle colonne Data, Descrizione, Categoria, Importo. Le uscite sono negative, come nel tuo file.
- Se modifichi il foglio a mano, il sito lo vede alla riapertura o toccando l'indicatore di stato in alto.
- Senza rete, le spese restano in coda sul dispositivo e partono appena torna la connessione.
- Se aggiungi una spesa in un mese che non ha ancora il foglio (es. `Lug27`), lo script lo crea copiando il mese precedente.
- "Elimina" svuota la riga nel foglio senza spostare le altre, così non si rompono formule e menu a tendina.
- I fogli riepilogo `2026` e `2027` continuano a funzionare. Le righe di Lug–Dic 2027 oggi non hanno formule: il sito calcola i totali da solo, quindi non servono.
- Se cambi `Code.gs`, ripubblica con *Distribuisci → Gestisci distribuzioni → Modifica → Nuova versione*.

## Sicurezza

Chi conosce sia l'indirizzo `/exec` sia la chiave può leggere e scrivere nel foglio, quindi non condividerli. Il sito `index.html` non contiene né dati né chiave: la chiave resta solo nel browser dei tuoi dispositivi.

## Pubblicare con GitHub Pages

1. Su github.com crea un repository (es. `spese`) e caricaci tutto il contenuto di questa cartella (*Add file → Upload files*).
2. *Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save*.
3. Dopo un minuto il sito è su `https://TUO-UTENTE.github.io/spese/`.

Nel repository non vanno mai: la chiave segreta vera (sta solo nello script su Google, `Code.gs` qui ha il segnaposto), l'indirizzo `/exec`, `anteprima.html` e i tuoi file Excel. Il `.gitignore` li esclude già.

Per modificare il sito: cambia i file in `sorgente/` e lancia `python3 sorgente/build.py`, che ricrea `index.html`.
