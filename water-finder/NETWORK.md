# NETWORK.md

## 1. Files loaded by the page (fill from Chrome DevTools > Network, reload with "Disable cache")
| Request | Type | Status | Size | Time |
|---|---|---|---|---|
| index.html | document | | | |
| style.css | stylesheet | | | |
| script.js | script | | | |
| data.json | fetch | | | |
| hero-water.jpg | image | | | |

`data.json` is loaded by `fetch()` in `loadRecords()` in script.js. Add what you observed (status codes, largest files, caching).

## 2. DNS lookup for my github.io host
Command (replace with your real GitHub username, i.e. the host of your GitHub Pages link):

```
nslookup YOUR-GITHUB-USERNAME.github.io
```

Real output (paste exactly what your terminal printed; do not use example values):

```
PASTE THE REAL nslookup OUTPUT HERE
```

### What the result means
- `nslookup` asks a DNS server to translate the host name (`username.github.io`) into IP addresses.
- The "Name" line is the host I asked about. The "Address" lines are the IP addresses of the GitHub Pages servers that answer for that name.
- The first "Server/Address" lines show which DNS resolver (my ISP or router) answered.
- GitHub Pages hosts many sites on shared servers, so different `github.io` names usually resolve to the same small set of GitHub IP addresses. The server then chooses my site from the host name in the request.
- "Non-authoritative answer" means the reply came from a DNS cache, not directly from GitHub's own DNS server. That is normal.

## 3. Static or dynamic?
**The website is static** (with client-side interactivity).

Why:
- GitHub Pages only sends the stored files `index.html`, `style.css`, `script.js`, `data.json` and the images. It runs no server-side code (no PHP, Node.js or database), so every visitor receives the same files.
- `data.json` is a plain file, not a live database.
- JavaScript runs in the visitor's browser and gives interactive behaviour (dropdown filters, search, sorting, favourites, the report form, dark mode and shareable URLs). This changes what the page shows on that device but does not make the site server-side dynamic.
- `localStorage` stores favourites, the theme choice and records added through the form inside the visitor's own browser only. Nothing is sent to a server, so other visitors never see them.
