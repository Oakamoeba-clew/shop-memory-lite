# Shop Memory Lite

Voice-first shop floor memory for people who run the floor with their hands full.

Hold the button, talk the note, let go. Shop Memory Lite transcribes on-device on iOS and Android, files the capture into today, and rolls it into an end-of-shift wrap. Tag a person from the shop book or the phone, then send the note as a text, email, or share. Lite is unlocked — there is no account and no paywall.

## What it does

- **Hold to talk** — press and hold the brass button, speak, release to save.
- **On-device speech** — native capture uses on-device recognition when the phone supports it. The web preview uses the browser Speech API so you can try the flow without a device.
- **People** — a shop book plus optional import from phone contacts.
- **Send a note** — SMS, email, or the system share sheet.
- **Today’s wrap** — one page of issues, quotes, follow-ups, and people mentioned. Share it at the end of the shift.

Notes stay on the device (`AsyncStorage`). Nothing is billed. Nothing is locked.

## Run it

```bash
npm install
npx expo start
```

Then open Expo Go on a phone, or press `w` for the web preview.

Web-only:

```bash
npm run web
```

The web script serves on port `43123`.

## GitHub Pages

Public web preview:

**https://oakamoeba-clew.github.io/shop-memory-lite/**

Push `main` to [Oakamoeba-clew/shop-memory-lite](https://github.com/Oakamoeba-clew/shop-memory-lite). GitHub Actions exports the Expo web build and deploys it.

One-time GitHub setup:

1. Repo **Settings → Pages**
2. **Source:** GitHub Actions
3. If Actions is blocked on a new repo, enable workflows under **Actions**

Then either wait for the next push, or run **Actions → Deploy web to GitHub Pages → Run workflow**.

On-device speech, haptics, SMS, and the real contacts database need a development build or Expo Go on a physical device. The web app is the full capture / people / wrap loop with typed notes and browser speech where the browser allows the microphone.

## Stack

Expo SDK 57, Expo Router, TypeScript, `expo-speech-recognition`, `expo-contacts`, `expo-sms`.
