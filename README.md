# Webbshop – Kursexamination i Grundläggande JavaScript

En responsiv e-handelsapplikation byggd i vanilla HTML, CSS och JavaScript som hämtar och hanterar produktdata från [DummyJSON](https://dummyjson.com/products).

## Filstruktur

Projektet följer kursens strikta filstruktur med separata lager för innehåll, design och logik (utan inline-CSS eller inline-JS):

sa-js-webshop-exam-2026/
├── index.html # Semantisk HTML-struktur
├── style.css # Mobile-first layout och responsiv styling
├── app.js # Applikationslogik, state och API-anrop
└── README.md # Dokumentation och tekniska val

## Arbetssätt & Git-flöde

Projektet drivs agilt enligt Kanban-metoden med WIP-gränser i GitHub Projects och versionshanteras via separata feature/-branches som granskas och mergas in i main via Pull Requests.
Gemini används som en projektledare när det gäller att skapa upp olika issues och lägga upp den generella planeringen samt tidplanen, men även som ett bollplank under projektets gång.

## Tekniska val & motiveringar (Logg)

### KB-01 – Projektgrund & filstruktur (feature/setup):

- Strikt uppdelning mellan struktur (index.html), presentation (style.css) och logik (app.js) för att hålla koden modulariserad, lättläst och i linje med examinationskraven.

### KB-02 – Baslayout & laddning av skript (feature/setup):

- Layouten är byggd mobile-first med CSS-variabler och responsiv CSS Grid så att den fungerar från smala mobilskärmar upp till desktop.
- <script src="app.js"></script> ligger placerat längst ner i <body> för att säkerställa att hela DOM-trädet är färdigparsat innan JavaScript körs, utan behov av extra attribut.

### KB-03: Asynkron produkthämtning & state-hantering

- **`async/await` med `fetch`:** Ger en linjär och lättläst flödeskontroll vid nätverksanrop mot DummyJSON API (`https://dummyjson.com/products`) jämfört med nästlade `.then()`-kedjor.
- **Flerstegsvalidering i `fetchProducts`:** Kontrollerar både HTTP-status (`response.ok`) med fallback-text för tom `statusText` (vanligt i HTTP/2 och HTTP/3) och svarets datastruktur (`Array.isArray(data.products)`), samt returnerar `null` i `catch` så anropande kod tydligt kan skilja på lyckat och misslyckat anrop.
- **Säker state-uppdatering i `initApp`:** `allProducts` initieras som en tom array (`[]`) och skrivs endast över när svaret validerats som en array (`Array.isArray(products)`), vilket förhindrar att applikationens grundtillstånd korrumperas vid misslyckade anrop.
- **Explicit startpunkt via `DOMContentLoaded`:** Säkerställer att DOM-elementen är inlästa innan initiering och statusuppdateringar körs.

### KB-04: Felhantering & centraliserad DOM-status

- **Centraliserad hjälpfunktion (`setStatus`):** All DOM-manipulering för laddnings-, fel- och färdigtillstånd (`hidden`, `textContent`, `.loader`) är samlad på ett ställe för att undvika duplicerad kod och göra gränssnittslogiken modulär.
- **`switch`-sats med `default`-gren:** Ger tydlig styrning över exklusiva tillstånd (`loading`, `error`, `finished`), skyddar mot saknade DOM-element (`!domEl`) och loggar felstavade/okända lägen i konsolen utan att krascha körningen.

### KB-05: Dynamisk produktrendering & tomläge (`feature/catalog-filter`)

- **Säker DOM-rendering i `renderProducts`:** Produktkort byggs dynamiskt med `document.createElement` och `textContent` i stället för `innerHTML`, vilket eliminerar risken för XSS-sårbarheter och ger en tydlig komponentstruktur. `productsGrid` rensas via `textContent = ""` innan ny lista ritas ut, och saknad alt-text på bilder faller tillbaka på `"Product image"`.
- **Utökat statusläge (`"no matches"`):** `setStatus` utökades med ett nytt läge för noll träffar. När en filtrerad array är tom (`productArr.length === 0`) visas ett tydligt meddelande (`"No matches found"`) samtidigt som eventuella laddningsklasser rensas, och vid träffar döljs statusen automatiskt via `"finished"`.

### KB-06: Dynamiska kategorier & kategorifiltrering (`feature/catalog-filter`)

- **Dynamisk extrahering med `Set` (`renderCategories`):** I stället för hårdkodade `<option>`-taggar samlas alla kategorier in från API-datan, dubbletter rensas automatiskt med `Set` och etiketterna formateras (bindestreck ersätts och orden versaliseras) innan de läggs till i `#category-select` via `new Option(...)`.
- **Icke-destruktiv filtrering (`categoryFiltering`):** Filtreringen körs med `.filter()` mot `categorySelector.value` (inklusive `"all"`) och returnerar alltid en ny array utan att ändra originaldatan i `allProducts`, skyddad med `Array.isArray`- och DOM-kontroller.

### KB-07: Kombinerat state, sök, sortering & initieringsflöde (`feature/catalog-filter`)

- **Söklogik med normalisering (`searchFiltering`):** Söksträngen trimmas och konverteras till gemener (`trim().toLowerCase()`) och matchas mot produkternas titlar. Vid tomt sökfält returneras listan direkt utan onödig filtrering, och varje produkt valideras innan strängmetoder anropas.
- **Uppslagsverk och oföränderlig sortering (`sortOptions` & `sortProducts`):** Sorteringslogiken är uppdelad i ett objekt-uppslagsverk (`priceAscending`, `priceDescending`, `ratingAscending`, `ratingDescending`) som matchar `value`-attributen i `index.html`. En ytlig kopia (`[...productList]`) skapas före `.sort()` eftersom `.sort()` muterar arrayer – på så sätt förblir `allProducts` orörd.
- **Centraliserad orkestrering (`applyFilters`):** En gemensam funktion kedjar ihop kategorifilter -> sökfilter -> sortering -> rendering utifrån `allProducts`. Eftersom alla filter alltid beräknas om från källistan bevaras det aktiva tillståndet oavsett vilken kontroll användaren ändrar.
- **Låsta kontroller tills laddning är klar (`initApp`):** `#search-input`, `#category-select` och `#sort-select` är inaktiverade (`disabled`) i HTML:en från start och låses upp först när `fetchProducts` har validerats och `allProducts` är ifylld. Det förhindrar att användaren interagerar med filter innan datan finns på plats vid exempelvis hög nätverks-latency.
