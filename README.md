# Webbshop – Kursexamination i Grundläggande JavaScript

En responsiv e-handelsapplikation byggd i vanilla HTML, CSS och JavaScript som hämtar och hanterar produktdata från [DummyJSON](https://dummyjson.com/products).

## Filstruktur

Projektet följer kursens strikta filstruktur med separata lager för innehåll, design och logik (utan inline-CSS eller inline-JS):


sa-js-webshop-exam-2026/
├── index.html   # Semantisk HTML-struktur
├── style.css    # Mobile-first layout och responsiv styling
├── app.js       # Applikationslogik, state och API-anrop
└── README.md    # Dokumentation och tekniska val

## Arbetssätt & Git-flöde

Projektet drivs agilt enligt Kanban-metoden med WIP-gränser i GitHub Projects och versionshanteras via separata feature/-branches som granskas och mergas in i main via Pull Requests. 
Gemini används som en projektledare när det gäller att skapa upp olika issues och lägga upp den generella planeringen samt tidplanen, men även som ett bollplank under projektets gång.

## Tekniska val & motiveringar (Logg)

 - KB-01 – Projektgrund & filstruktur (feature/setup): Strikt uppdelning mellan struktur (index.html), presentation (style.css) och logik (app.js) för att hålla koden modulariserad, lättläst och i linje med examinationskraven.

 - KB-02 – Baslayout & laddning av skript (feature/setup): Layouten är byggd mobile-first med CSS-variabler och responsiv CSS Grid så att den fungerar från smala mobilskärmar upp till desktop. <script src="app.js"></script> ligger placerat längst ner i <body> för att säkerställa att hela DOM-trädet är färdigparsat innan JavaScript körs, utan behov av extra attribut.