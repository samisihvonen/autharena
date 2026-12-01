# Auth-Arena 2.0 — Phase 2: selkeä käyttöliittymä ja agenttien seuranta

Tämä paketti sisältää Phase 2:n frontend-muutokset nykyisen GitHub-repositorion tarkastettuun rakenteeseen perustuen.

## Käyttöliittymän muutokset

- Sivupalkki supistuu neljään näkymään: **Etusivu**, **Agenttien työskentely**, **Tulokset** ja **Asetukset**.
- Etusivu näyttää backendistä haetut kokeet ja tilat. Aiemman etusivun staattinen suorituskykykäyrä ja keinotekoiset mallipisteet poistuvat.
- Agenttien työskentely näyttää kokeiden run-suoritukset, niiden tilat ja tallennetut execution trace -tapahtumat.
- Näkymä päivittyy automaattisesti. Se ei keksi etenemisprosentteja eikä esitä agenttia aktiivisena ilman backendin RUNNING-tilassa olevaa run-tietuetta.
- Yläpalkista poistetaan esimerkkikäyttäjä, demohaku ja staattinen ilmoitusmerkki.
- Sivupalkista poistetaan staattinen 72 % tilapalkki. Backendin tila näytetään todellisen health-kutsun perusteella.

## Tiedostot

- `frontend/src/HomePage.tsx` — uusi tilannekuva.
- `frontend/src/AgentActivityPage.tsx` — agenttien suoritus- ja tapahtumanäkymä.
- `frontend/src/phase2-home.css` — etusivun tyylit.
- `frontend/src/phase2-agent-activity.css` — agenttinäkymän tyylit.
- `apply_phase2.py` — varmistettu, varmuuskopiot tekevä sovellusskripti.

## Käyttöönotto

1. Tee repositoriosta varmuuskopio tai varmista, että Git-työpuu on puhdas.
2. Kopioi tämän paketin `frontend/src/`-hakemiston sisältö vastaavaan repositorion hakemistoon.
3. Kopioi `apply_phase2.py` repositorion juureen.
4. Aja repositorion juuresta:

   ```bash
   python apply_phase2.py
   ```

   Skripti tarkistaa App.tsx:n odotetun rakenteen ennen kirjoittamista ja luo varmuuskopiot tiedostoista `App.tsx.phase2.bak` ja `App.css.phase2.bak`.

5. Rakenna frontend:

   ```bash
   cd frontend
   npm ci
   npm run build
   ```

6. Tarkista selaimessa Etusivu, Agenttien työskentely, Tulokset sekä Asetukset. Testaa myös uuden benchmarkin luominen.

## Backend-riippuvuudet ja rajaukset

Tämä UI-versio käyttää jo olemassa olevia API-metodeja:

- `GET /experiments`
- `GET /results/experiments/{experimentUuid}/runs`
- `GET /results/runs/{runUuid}/traces`
- `GET /stats`
- `GET /health`

Agenttien näkymä näyttää ainoastaan backendin tallentamat suoritukset ja tapahtumat. Se ei vielä tarjoa varsinaista agenttien sisäistä ajonaikaista tilannevirtaa. Seuraava backend-vaihe tarvitsee tapahtumamallin sekä SSE- tai WebSocket-rajapinnan, jolla voidaan lähettää esim. `RUN_CREATED`, `AGENT_STARTED`, `TOOL_CALL_STARTED`, `TOOL_CALL_FINISHED`, `FINDING_REPORTED`, `VERIFICATION_FINISHED` ja `RUN_FINISHED`.

## Testauksen tila

Muutokset on sovitettu GitHubin tämänhetkiseen `main`-haaran `App.tsx`, `api.ts`, `pages.tsx` ja `App.css` -rakenteeseen. Tätä pakettia ei ole ajettu varsinaisessa repositoriossa, eikä `npm run build` -tulosta ole vahvistettu. Aja yllä olevat komennot ennen muutosten hyväksymistä.
