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

### KB-07.5 – Alfabetisk sortering & språkanpassning (`feature/catalog-filter`, PR #22)

- Utökat `sortOptions` i `app.js` med `titleAscending` och `titleDescending` baserat på `localeCompare(..., "en")`, matchat mot produktkatalogens engelska titlar.
- Uppdaterat `#sort-select` i `index.html` med motsvarande `<option>`-värden (`titleAscending`, `titleDescending`) och enhetliga engelska etiketter för pris- och betygssortering.
- Uppdaterat varumärkeslänken i headern i `index.html` från `Nordic Shop` till `All-in-one Mart`.

### KB-08: Varukorgslogik & UI-synkronisering (`feature/cart`)

- **Minimal state-modell (`cart`):** Varukorgen lagrar endast `{ id, quantity }` per rad i stället för att duplicera hela produktobjekt från API:et. Produktdata (titel, bild, pris) slås upp vid behov via `getProductById`, vilket säkerställer att `allProducts` förblir enda sanningskällan (_single source of truth_).
- **Tydliga mutationsfunktioner (`addToCart`, `decreaseQuantity`, `removeFromCart`):** Varje ändring av varukorgen sker i en egen avgränsad funktion med tidiga avbrott (_guard clauses_) om produkten eller posten saknas. När antalet når `0` delegerar `decreaseQuantity` direkt till `removeFromCart` för att undvika duplicerad borttagningslogik.
- **Centraliserad UI-synk (`syncCart`):** All uppdatering av varukorgens gränssnitt (badge-räknare, produktlista, totalsumma samt `disabled`-status på `#checkout-btn`) är samlad i en och samma funktion. `renderCartItems` rensar containern med `replaceChildren()` och bygger DOM-noder säkert med `document.createElement` och `textContent`.
- **Realtidsberäkning med `reduce`:** Både `updateCartBadge` och `calculateCartTotal` räknar ut totalt antal respektive totalpris (avrundat med `.toFixed(2)`) direkt från `cart` i realtid och hoppar säkert över eventuella poster som inte matchar en giltig produkt.

### KB-09: Persistens i `localStorage` & beställningsflöde (`feature/cart`)

- **Commit-mönster (`commitCart`):** En hjälpfunktion kapslar in kedjan `saveCart(cart)` → `syncCart()`. Alla state-förändrande funktioner anropar `commitCart()`, vilket garanterar att minne (`cart`), lagring (`localStorage`) och DOM alltid hålls i synk utan upprepade sparanrop. Vid uppstart i `initCart()` körs i stället endast `syncCart()` efter inläsning för att undvika onödig skrivning.
- **Robust inläsning & sanering (`loadCart` & `isValidCartItem`):** Lagring sker under en versionshanterad nyckel (`shopping_cart_v1`). Vid inläsning skyddar `try/catch` mot korrupt JSON, typ- och formatkontroller säkerställer att varje post är ett objekt med positiva heltal för `id` och `quantity`, och ogiltig data rensas automatiskt.
- **Katalogvalidering vid uppstart (`initCart`):** Efter att katalogen (`allProducts`) har hämtats filtreras den inlästa varukorgen mot befintliga produkt-ID:n för att rensa bort föråldrade eller borttagna poster. Den städade listan skrivs tillbaka till `localStorage` endast om något faktiskt togs bort.
- **Ren städning vid tom korg (`saveCart`):** När varukorgen töms (`cartItems.length === 0`) tas nyckeln bort med `localStorage.removeItem(CART_STORAGE_KEY)` i stället för att spara en tom array (`"[]"`).
- **Beställningsflöde med spärr (`orderConfirmation`):** Funktionen utgår från `cart.length === 0` som _guard clause_ (snarare än råvärdet i `localStorage`), läser ut totalsumman via `calculateCartTotal()` _innan_ `cart` nollställs, visar en tydlig bekräftelse-alert, tömmer state och lagring via `commitCart()` och stänger varukorgen med `toggleCart(false)`. Som extra UX-stöd hålls `#checkout-btn` visuellt och funktionellt inaktiverad när varukorgen är tom.
