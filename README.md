# Omregn

Enhetsomregner for iPhone og Android, laget med Expo (React Native).
Lengde er standard med meter valgt. Tast et tall, og alle andre enheter vises over tastaturet.
Trykk på en annen enhet, så gjelder tallet den enheten. Hold inne en rad for å kopiere verdien.

## Kom i gang

```bash
npm install
npx expo start        # skann QR-koden med Expo Go-appen på telefonen
npm test              # tester alle omregninger
npm run typecheck
```

- Enheter og formler: `src/units.ts` (en ny enhet er én linje med faktor mot SI-enheten)
- Skjermen: `App.tsx`
- Ikoner: `assets/`
- App-navn, ID-er og versjon: `app.json`. Byggeoppsett: `eas.json`

## Veien til App Store og Google Play

### 1. Kontoer (gjøres én gang)
| Konto | Pris | Merknad |
|---|---|---|
| Expo (expo.dev) | Gratis | Bygger appene i skyen, ingen Mac nødvendig |
| Apple Developer Program | 99 USD per år | Godkjenning tar fra noen timer til et par dager |
| Google Play Console | 25 USD én gang | Nye personlige kontoer må teste med 12 testere i 14 dager før lansering |

### 2. Velg app-ID
Bytt `no.omregn.app` i `app.json` (`ios.bundleIdentifier` og `android.package`) til en ID du eier,
f.eks. `no.dittnavn.omregn`. Den kan ikke endres etter første opplasting.

### 3. Test på egen telefon
```bash
npx expo start                                   # rask test i Expo Go
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android   # APK du kan installere direkte
```

### 4. Bygg for butikkene
```bash
npx eas-cli@latest build --profile production --platform all
```
EAS lager signeringssertifikater for iOS og nøkkel for Android automatisk (svar ja når den spør).

### 5. Last opp
```bash
npx eas-cli@latest submit --platform ios       # går til App Store Connect / TestFlight
npx eas-cli@latest submit --platform android   # første gang: last opp .aab manuelt i Play Console
```

### 6. Butikksidene
Begge butikkene krever: navn, kort beskrivelse, skjermbilder (iPhone 6,9" og Android-telefon),
ikon, kategori (Verktøy / Utilities), aldersgrense, og en personvernerklæring (en enkel nettside
som sier at appen ikke samler inn data). I App Store Connect svarer du «Data Not Collected»,
i Play Console fyller du ut «Data safety» på samme måte.

### 7. Gjennomgang og lansering
- Apple: send til review, vanligvis 1–2 dager.
- Google: lukket test (12 testere, 14 dager) for nye personlige kontoer, deretter søk om produksjon,
  gjennomgang tar vanligvis noen dager.

### Oppdateringer senere
- Kun JavaScript-endringer: `npx eas-cli@latest update` (krever `expo-updates`).
- Nye versjoner: øk `version` i `app.json`, bygg og send inn på nytt (byggnummer økes automatisk).
