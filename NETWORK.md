# NETWORK.md

## 1. Files loaded by the page (fill from Chrome DevTools > Network, reload with "Disable cache")
| Request | Type | Status | Size | Time |
|---|---|---|---|---|
| index.html | document |200|3.8 kB | 291.78 ms|
| style.css | stylesheet |200 |3.2 kB | | 74 ms |
| script.js | script |200 | 8.4 kB | 270 ms|
| data.json | fetch | 200 | 1.6 kb | 1.74 s |
| hero-water.jpg | image | 200 | 251 kB | 1.53 s |

`data.json` is loaded by `fetch()` in `loadRecords()` in script.js.Observed with "Disable cache" ticked in Chrome DevTools:

- **Status codes:** All five files returned 200 OK. With the cache on, the browser got 304 Not Modified for unchanged files.
- **Total load:** 36 requests and about 7.2 MB transferred. 32 of the requests are images, and they make up almost all of the page weight (about 7,184 kB).
- **Largest files:** The photos (each about 190 to 290 kB) are far bigger than index.html, style.css, script.js or data.json. hero-water.jpg is 251 kB, and sdg-water.jpg is the largest at 289 kB.
- **Slowest small file:** data.json took 1.74 s even though it is only 1.6 kB. It is requested by script.js (line 29) after the script runs.
- **Caching:** GitHub Pages sends Cache-Control: max-age=600, so the browser may reuse files for 10 minutes. X-Cache showed MISS because the cache was disabled.
- **Protocol and server:** Served over HTTPS using HTTP/2 (h2) by GitHub.com. The HTML is compressed with gzip.


## 2. DNS lookup for my github.io host
Command (replace with your real GitHub username, i.e. the host of your GitHub Pages link):

```
nslookup YOUR-GITHUB-USERNAME.github.io
```

Real output (paste exactly what your terminal printed; do not use example values):

```
PS C:\Users\Admin\OneDrive\Desktop\water-finder-updated> nslookup kshitiz77-max.github.io
Server:  dev.opt
Address:  192.168.18.1

Non-authoritative answer:
Name:    kshitiz77-max.github.io
Addresses:  2606:50c0:8002::153
          2606:50c0:8003::153
          2606:50c0:8000::153
          2606:50c0:8001::153
          185.199.108.153
          185.199.111.153
          185.199.110.153
          185.199.109.153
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
