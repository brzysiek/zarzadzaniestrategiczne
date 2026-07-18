# Wdrożenie na cyberfolks

Strona jest w 100% statyczna (Astro build → same pliki HTML/CSS/JS/fonty).
Node.js jest potrzebny tylko do **budowania** strony — nigdy do jej
serwowania. Apache na cyberfolks tylko podaje gotowe pliki. Dlatego:

- Serwer **nie** potrzebuje Node.js, npm ani gita do działania strony.
- Build (`npm run build`) musi się odbyć **poza serwerem** — albo lokalnie
  na Twoim komputerze, albo automatycznie na GitHubie (rekomendowane, opcja A).
- Na serwer trafia wyłącznie zawartość katalogu `dist/` po buildzie.

Masz dwie opcje wdrożenia. **Opcja A (automatyczna) jest zalecana** — raz
skonfigurowana, każdy `git push` na `main` sam wdroży zmiany.

---

## Opcja A: automatyczny deploy przez GitHub Actions (zalecane)

Workflow już jest w repo: `.github/workflows/deploy.yml`. Buduje stronę i
wysyła `dist/` na serwer przez SSH (rsync). Musisz tylko skonfigurować
dostęp SSH i 4 sekrety w GitHubie — jednorazowo.

### 1. Włącz/sprawdź dostęp SSH w cyberfolks

Napisałeś, że dostęp SSH już masz. Będziesz potrzebować:

- **hosta** SSH (zwykle coś w stylu `s123.cyberfolks.pl` — sprawdzisz w
  panelu cPanel → sekcja "SSH Access" / "Dostęp SSH", albo w mailu
  powitalnym od cyberfolks)
- **użytkownika** (login cPanela)
- **portu** SSH (u cyberfolks to zwykle `22`, ale cPanel czasem pokazuje
  niestandardowy port — sprawdź w panelu SSH Access)
- **ścieżki docelowej** na serwerze — katalogu, który Apache serwuje jako
  główną domenę. Zwykle to `public_html/` (jeśli domena
  zarzadzaniestrategiczne.pl jest głównym kontem) albo
  `public_html/zarzadzaniestrategiczne.pl/` (jeśli to domena dodatkowa
  na koncie, na którym siedzi już coś innego, np. brzyski.com). Sprawdź w
  cPanel → "Domains" / "Addon Domains", kolumna "Document Root".

### 2. Wygeneruj osobną parę kluczy SSH tylko do deployu

Nie używaj do tego swojego prywatnego klucza (tego samego, którym łączysz
się z GitHubem) — wygeneruj nowy, dedykowany klucz, żeby GitHub Actions
miał dostęp wyłącznie do wgrywania plików, ograniczony do jednego celu:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/cyberfolks_deploy -N "" -C "github-actions-deploy"
```

To utworzy dwa pliki:
- `~/.ssh/cyberfolks_deploy` — klucz prywatny (trafi do sekretu GitHuba)
- `~/.ssh/cyberfolks_deploy.pub` — klucz publiczny (trafia na serwer)

### 3. Dodaj klucz publiczny na serwer

Najprościej przez cPanel:

1. cPanel → **SSH Access** → **Manage SSH Keys** → **Import Key**
2. Wklej zawartość `~/.ssh/cyberfolks_deploy.pub`
3. Po imporcie kliknij **Authorize** przy tym kluczu

Alternatywnie, jeśli masz już działającą sesję SSH na serwer, możesz
dopisać zawartość pliku `.pub` do `~/.ssh/authorized_keys` ręcznie.

### 4. Dodaj sekrety w repo na GitHubie

W repo: **Settings → Secrets and variables → Actions → New repository
secret**. Dodaj cztery sekrety:

| Nazwa sekretu     | Wartość                                                        |
|--------------------|-----------------------------------------------------------------|
| `DEPLOY_SSH_KEY`  | cała zawartość pliku `~/.ssh/cyberfolks_deploy` (klucz prywatny) |
| `DEPLOY_HOST`     | host SSH, np. `s123.cyberfolks.pl`                              |
| `DEPLOY_USER`     | login cPanela                                                   |
| `DEPLOY_PORT`     | port SSH, np. `22`                                              |
| `DEPLOY_TARGET`   | ścieżka docelowa, np. `/home/twojlogin/public_html/`            |

Uwaga: `DEPLOY_TARGET` musi kończyć się `/`, i najlepiej wskazywać na
katalog, w którym mają wylądować pliki bezpośrednio (bez podkatalogu
`dist`) — workflow synchronizuje **zawartość** `dist/` do tego katalogu.

### 5. Uruchom deploy

Wystarczy `git push` na `main` — workflow uruchomi się sam. Możesz też
odpalić go ręcznie: zakładka **Actions** w repo → "Deploy to cyberfolks"
→ **Run workflow**.

Pierwszy przebieg sprawdź w zakładce Actions — jeśli coś pójdzie nie tak
najczęstsze przyczyny to zły port, zła ścieżka `DEPLOY_TARGET`, albo klucz
publiczny nieautoryzowany w cPanelu (krok 3).

**Ważne:** workflow używa `rsync --delete`, czyli usuwa na serwerze pliki,
których nie ma w nowym buildzie. To pożądane zachowanie (serwer zawsze
odzwierciedla `dist/`) — ale upewnij się, że `DEPLOY_TARGET` **nie**
wskazuje na katalog, w którym trzymasz coś innego (np. całą resztę
`public_html`, jeśli są tam inne strony).

---

## Opcja B: deploy ręczny (fallback, bez GitHub Actions)

Przydatne do pierwszego szybkiego testu albo gdy nie chcesz na razie
konfigurować sekretów.

1. Zbuduj stronę lokalnie:
   ```bash
   npm ci
   npm run build
   ```
   Powstanie katalog `dist/` z gotową statyczną stroną.

2. Wgraj **zawartość** `dist/` (nie sam folder `dist`, tylko to co jest w
   środku) do katalogu `public_html/` (lub odpowiedniego document rootu)
   na serwerze:
   - przez **cPanel File Manager** (upload + rozpakowanie zip), albo
   - przez klienta SFTP (np. FileZilla) — połącz się danymi z kroku 1
     powyżej (host/user/port), i przeciągnij zawartość `dist/` do
     `public_html/`.

3. Upewnij się, że plik `.htaccess` (jest w `dist/.htaccess` po buildzie)
   też trafił na serwer — czasem klienci FTP/File Managery ukrywają pliki
   zaczynające się od kropki. Włącz w nich pokazywanie ukrytych plików.

Przy kolejnych zmianach powtarzasz kroki 1–2 ręcznie — stąd warto docelowo
przejść na Opcję A.

---

## Opcja C: klonowanie i build bezpośrednio na serwerze (SSH)

Zamiast budować lokalnie i wgrywać pliki, możesz zrobić `git clone` +
`npm run build` bezpośrednio na serwerze przez SSH — pod warunkiem że
cyberfolks udostępnia tam Node.js. Ten projekt wymaga **Node ≥22.12**
(patrz `package.json` → `engines`).

### 1. Zaloguj się przez SSH i sprawdź Node

```bash
ssh twojlogin@s123.cyberfolks.pl -p 22
node -v && npm -v
```

Jeśli komenda nie istnieje albo wersja jest za stara, doinstaluj Node
przez [nvm](https://github.com/nvm-sh/nvm) — działa w katalogu domowym,
bez uprawnień roota (nie trzeba korzystać z cPanelowego "Setup Node.js
App", który jest raczej do uruchamiania długożyjących aplikacji Node, a
nie jednorazowych buildów):

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 22
nvm use 22
node -v
```

### 2. Dodaj klucz SSH do odczytu repozytorium (deploy key)

Serwer potrzebuje własnych danych dostępowych do GitHuba — to nie jest
ten sam klucz, którym Ty łączysz się ze swojego komputera, ani ten z
Opcji A (tamten jest do wgrywania plików w drugą stronę). Wygeneruj nową
parę kluczy, tylko do odczytu:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_read -N "" -C "server-clone-readonly"
cat ~/.ssh/github_read.pub
```

Skopiuj wypisany klucz publiczny i dodaj go w GitHubie: repo →
**Settings → Deploy keys → Add deploy key** — wklej klucz, **zostaw
odznaczone** "Allow write access" (ma być tylko do odczytu).

Następnie powiedz SSH na serwerze, żeby używał tego klucza dla GitHuba:

```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/github_read
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
```

### 3. Sklonuj repo — poza `public_html`

Nie klonuj bezpośrednio do `public_html/` — trafiłyby tam `node_modules`,
`.git`, pliki `.astro/.md` itd., czyli surowe źródła zamiast gotowej
strony. Sklonuj do osobnego katalogu:

```bash
mkdir -p ~/apps
cd ~/apps
git clone git@github.com:brzysiek/zarzadzaniestrategiczne.git
cd zarzadzaniestrategiczne
```

### 4. Zainstaluj zależności i zbuduj

```bash
npm ci
npm run build
```

Powstanie katalog `dist/` z gotową statyczną stroną (tak samo jak przy
buildzie lokalnym).

### 5. Skopiuj `dist/` do `public_html`

Podmień ścieżkę na faktyczny document root Twojej domeny (sprawdzisz w
cPanel → Domains):

```bash
rsync -av --delete dist/ ~/public_html/
```

`rsync -a` sam obejmuje pliki zaczynające się od kropki (w tym
`.htaccess`), więc nic nie trzeba włączać ręcznie. Jeśli `rsync` nie jest
dostępny na koncie, zadziała też:

```bash
cp -a dist/. ~/public_html/
```

### 6. Kolejne aktualizacje (po pierwszym uruchomieniu)

Po `git push` na `main` z Twojego komputera, na serwerze wystarczy:

```bash
cd ~/apps/zarzadzaniestrategiczne
git pull
npm ci
npm run build
rsync -av --delete dist/ ~/public_html/
```

Te same cztery komendy robi za Ciebie automatycznie workflow z Opcji A —
gdy już potwierdzisz, że Node i ścieżki działają (czyli po przejściu
kroków 1–5), warto przepiąć się na Opcję A i mieć to w pełni
zautomatyzowane, zamiast logować się po każdej zmianie.

---

## Domena i SSL

1. **DNS**: w miejscu, gdzie zarządzasz domeną zarzadzaniestrategiczne.pl
   (rejestrator albo panel DNS), ustaw rekordy A/AAAA lub NS tak, żeby
   domena wskazywała na cyberfolks — dokładne wartości (adres IP serwera
   lub nameservery) znajdziesz w mailu powitalnym z cyberfolks albo w
   cPanel → "General Information".
2. W cPanelu dodaj domenę zarzadzaniestrategiczne.pl jako domenę główną
   konta albo **Addon Domain**, jeśli to kolejna domena na koncie, gdzie
   już stoi brzyski.com.
3. **SSL**: cyberfolks ma zwykle darmowy **AutoSSL** (Let's Encrypt)
   włączony domyślnie dla domen na koncie — sprawdź cPanel → **SSL/TLS
   Status**, uruchom "Run AutoSSL" jeśli certyfikat się jeszcze nie
   wygenerował. `.htaccess` w repo już wymusza przekierowanie na HTTPS,
   więc zadziała automatycznie, gdy tylko certyfikat będzie aktywny.

---

## Checklist przed pierwszym realnym wdrożeniem

Rzeczy, które w tym szablonie są celowo placeholderami — do podmiany
zanim strona pójdzie na produkcję:

- [ ] `NewsletterForm.astro` — formularz to obecnie placeholder
      (`data-newsletter-placeholder`). Trzeba podmienić na prawdziwy embed
      z MailerLite (formularz/kod embed z Twojego konta).
- [ ] `polityka-prywatnosci/index.astro` i `en/privacy-policy/index.astro`
      — treść to placeholder, wymaga realnego tekstu zgodnego z RODO
      (wymienia MailerLite jako procesora danych + ewentualną analitykę).
- [ ] `o-mnie/index.astro` i `en/about/index.astro` — bio to lorem ipsum,
      podmień na prawdziwe.
- [ ] Dwa artykuły testowe (SWOT + wprowadzenie) mają treść lorem ipsum w
      środku (nagłówek/lead są prawdziwe) — do zastąpienia realnymi
      tekstami przed publikacją.
- [ ] Sprawdź `astro.config.mjs` — `site: 'https://zarzadzaniestrategiczne.pl'`
      musi się zgadzać z docelową domeną (już ustawione poprawnie).
- [ ] Po wdrożeniu: zweryfikuj `https://zarzadzaniestrategiczne.pl/sitemap-index.xml`,
      `/robots.txt`, `/llms.txt`, `/rss.xml` i `/en/rss.xml` faktycznie
      działają na produkcji.

---

## Szybka checklista pierwszego wdrożenia (skrót)

1. Sprawdź document root domeny w cPanelu.
2. Wygeneruj klucz deployu (`ssh-keygen`), zaimportuj publiczny w cPanel
   SSH Access, autoryzuj.
3. Dodaj 5 sekretów w GitHub (`DEPLOY_SSH_KEY`, `DEPLOY_HOST`,
   `DEPLOY_USER`, `DEPLOY_PORT`, `DEPLOY_TARGET`).
4. `git push` na `main` albo ręczne "Run workflow" w zakładce Actions.
5. Ustaw DNS domeny na cyberfolks, poczekaj na propagację.
6. Włącz/sprawdź AutoSSL w cPanel.
7. Odwiedź stronę na `https://zarzadzaniestrategiczne.pl`.
