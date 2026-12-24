# Ledger ERP Lite — GitHub + npm commands (Windows / macOS / Linux)

Project: **Project 5 of 13 | MERN Stack | Ledger Family — Ledger ERP Lite**
Author: Muhammad Haroon

---

## 0. One-time setup (sirf pehli baar)

```bash
git config --global user.name  "Muhammad Haroon"
git config --global user.email "your-email@example.com"
git --version
node -v
npm -v
```

Agar git installed na ho → https://git-scm.com/download/win
Agar node/npm na ho → https://nodejs.org (LTS)

---

## 1. GitHub par naya repo banayein (website se)

1. https://github.com/new par jayein
2. **Repository name:** `ledger-erp-lite`
3. **Public** (ya Private) select karein
4. ❗ **Add a README / .gitignore / license — koi bhi tick NA karein** (warna push conflict dega)
5. **Create repository** → agla page khulega, wahan se URL copy kar lein

---

## 2. Upload — Option A: normal git (recommended)

Terminal / PowerShell ko **project folder ke andar** kholein
(jahan `index.html`, `src`, `package.json` hain):

```bash
cd path/to/ledger-erp-lite

git init
git add .
git commit -m "Ledger ERP Lite — modular ERP front-end (Project 5 of 13)"
git branch -M main
git remote add origin https://github.com/<USERNAME>/ledger-erp-lite.git
git push -u origin main
```

`<USERNAME>` ki jagah apna GitHub username likhein.
Push par password nahi, **Personal Access Token** maangega:
GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
→ Generate new token → scope **repo** tick → copy → paste as password.

Aage ke updates ke liye sirf 3 commands:

```bash
git add .
git commit -m "your message"
git push
```

---

## 3. Upload — Option B: GitHub CLI (ek hi command)

```bash
winget install --id GitHub.cli      # Windows
gh auth login                       # browser se login
cd path/to/ledger-erp-lite
git init && git add . && git commit -m "Ledger ERP Lite"
gh repo create ledger-erp-lite --public --source=. --remote=origin --push
```

---

## 4. GitHub Pages par live link (optional, 30 second)

```bash
git checkout -b gh-pages
git push origin gh-pages
```

Repo → **Settings → Pages** → Source: `Deploy from a branch` →
Branch: **gh-pages** / root → Save.
Link milega: `https://<USERNAME>.github.io/ledger-erp-lite/`

---

## 5. npm commands

### Install + run

```bash
cd path/to/ledger-erp-lite
npm install          # sirf playwright (dev dependency) — optional
npm start            # local server → http://localhost:5173
```

> Server zero-dependency hai (`scripts/serve.mjs`), `index.html` seedha
> double-click karke bhi chal jata hai — server ki zarurat nahi.

### Sab scripts

| Command | Kya karta hai |
|---|---|
| `npm run build` | `src/` (template + css + js) → single `index.html` |
| `npm start` / `npm run dev` | static server port 5173 |
| `npm test` | console-error check (1280 + 900 px) + 59 interaction assertions |
| `npm run test:fuzz` | 7 views ke 84 buttons ek-ek karke click (0 error expected) |
| `npm run test:all` | dono test suites |
| `npm run zip` | `ledger-erp-lite.zip` dobara banata hai |

### Playwright (pehli baar, tests ke liye)

```bash
npm install
npx playwright install chromium
npm test
```

### Agar repo npm package ki tarah publish karna ho (optional)

```bash
npm login
npm version patch
npm publish            # package.json me "private": true hata dein
```

---

## 5b. Login shortcut (demo + testing)

`index.html` parhiye to pehle login screen aayega:

| Cheez | Value |
|---|---|
| Email | `haroon@ledgererp.app` (koi bhi valid email chalega) |
| Password | `ledger2026` (4+ characters) |
| Role | Admin / Purchase User / Sales User / Accountant |

Bina type kiye seedha app dekhna ho to URL ke aakhir me `?skip=1` laga dein:

```powershell
Start-Process "index.html?skip=1"
```

Ya live site par: `https://ledger-erp-lite-974a.vercel.app/?skip=1`

Sign out: profile menu (top-left avatar/badge) → **Sign out**.

Login ke tests alag chalte hain:

```powershell
node scripts/py.mjs _dev/test_login.py
```

## 6. Common errors

| Error | Hal |
|---|---|
| `remote origin already exists` | `git remote set-url origin https://github.com/<USERNAME>/ledger-erp-lite.git` |
| `failed to push some refs` | `git pull --rebase origin main` phir `git push` |
| `Authentication failed` | password ki jagah Personal Access Token use karein |
| `src refspec main does not match` | pehle `git add . && git commit -m "init"` |
| `npm start` port busy | `PORT=4000 npm start` (Windows: `set PORT=4000 && npm start`) |
| `python3` not found (Windows) | `python build.py` chalayein, ya Python install karein |

---

## 7. PowerShell — jo errors aa rahe hain unka seedha hal

### "error: remote origin already exists" + "URL returned error: 400"
Aap ne command me `<USERNAME>` **literally** likh diya tha. GitHub par wo URL exist nahi karta.
`<` aur `>` sirf placeholder hain — unki jagah **apna username** likhna hai (bina brackets).

Purana galat remote hata dein, phir sahi lagayein:

```powershell
git remote remove origin
git remote add origin https://github.com/apna-username/ledger-erp-lite.git
git remote -v
git push -u origin main
```

`apna-username` = aapka GitHub username (e.g. `ayeshanadeem`).

### GitHub CLI wala tareeqa (username type karne ki zarurat nahi)
```powershell
winget install --id GitHub.cli
gh auth login
gh repo create ledger-erp-lite --public --source=. --remote=origin --push
```

### PowerShell me multi-line paste
PowerShell me ek saath 6 lines paste karne par `>>` continuation aata hai aur
commands galat chalti hain. **Ek line paste karein → Enter → phir agli line.**

---

## 8. Windows npm — exact commands

Folder ka naam me space aur `(3)` hai, is liye path **quotes** me dein:

```powershell
cd "C:\Users\Ayesha Nadeem\Desktop\ledger-erp-lite (3)"
node -v
npm -v
npm install
npm start
```

Browser me kholein: **http://localhost:5173**  (band karne ke liye `Ctrl + C`)

Behtar hai folder rename kar dein (space/parentheses hata dein):

```powershell
cd $HOME\Desktop
Rename-Item "ledger-erp-lite (3)" "ledger-erp-lite"
cd "ledger-erp-lite"
npm start
```

### Agar `npm install` skip karna ho
Zaruri nahi — `npm start` ke liye koi dependency install nahi karni padti.
Server (`scripts/serve.mjs`) zero-dependency hai. `npm install` sirf tests (playwright) ke liye.

### build / test (Windows)
`python3` Windows par nahi hota, is liye scripts me wrapper hai jo khud `py`/`python` dhoond leta hai:

```powershell
npm run build     # src/ → index.html
npm test          # console + 59 interaction checks
npm run test:fuzz # 84 buttons
```

Agar Python install hi na ho: https://www.python.org/downloads/ (install karte waqt
**"Add python.exe to PATH"** tick karein).

---

## 9. Sab kuch GitHub par — 3 tareeqe

### Tareeqa 1 (sabse aasan): helper script
PowerShell me project folder ke andar:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\push-to-github.ps1
```

Script khud: git init → add → commit → username poochhe → remote set → push kar deta hai.

### Tareeqa 2: GitHub CLI (username type nahi karna padta)
```powershell
winget install --id GitHub.cli
gh auth login
cd "<project folder jahan package.json hai>"
git init
git add .
git commit -m "Ledger ERP Lite - Project 5 of 13"
gh repo create ledger-erp-lite --public --source=. --remote=origin --push
```

### Tareeqa 3: manual (ek line at a time, Enter dabate hue)
```powershell
cd "<project folder jahan package.json hai>"
git init
git add .
git commit -m "Ledger ERP Lite - Project 5 of 13"
git branch -M main
git remote remove origin
git remote add origin https://github.com/APNA-USERNAME/ledger-erp-lite.git
git push -u origin main
```

`APNA-USERNAME` ki jagah apna asli username (brackets ke baghair).
`git remote remove origin` par "No such remote" aaye to ignore karein.

### Username galti se aisa na likhein
| Galat (400 error) | Sahi |
|---|---|
| `https://github.com/<USERNAME>/...` | `https://github.com/ayeshanadeem/...` |
| `https://github.com/apna-username/...` | `https://github.com/ayeshanadeem/...` |

---

## 10. Vercel par deploy (static — koi build nahi)

Vercel ne `npm run build` chalaya jo Python maangta hai → fail. Fix: repo me
`vercel.json` daal diya gaya hai jo sirf `index.html` ko static serve karta hai.

```powershell
git add .
git commit -m "deploy: static vercel config (no build step)"
git push
```

Fir Vercel dashboard:
**Project → Settings → Build & Development Settings**
- Framework Preset: **Other**
- Build Command: **Override → khali chhor dein** (ya `npm run build` hata dein)
- Output Directory: **`.`** (override off)
- Install Command: **Override → `npm install --omit=dev`** (ya khali)
→ **Redeploy**

### Agar phir bhi fail ho
Vercel project delete kar ke naya import karein (repo me `vercel.json` pehle se hai),
kuch set karne ki zarurat nahi — khud static detect kar lega.

### GitHub Pages (isko Vercel ki zarurat hi nahi)
Settings → Pages → Branch **main** / root → Save →
`https://ayesha48819-blip.github.io/ledger-erp-lite/`
