# Midnight Vault 2027 — Interactive New Year Surprise

A zero-dependency, interactive romantic New Year 2027 mystery website designed for instant deployment on **Vercel**.

## What's Inside
1. **Chapter I — The Starlight Cipher**: Interactive rotating astrolabe & live Caesar-shift decoder puzzle.
2. **Chapter II — The Enchanted Tarot Match**: 12-card 3D flip memory match that assembles a secret 6-word message.
3. **Chapter III — Moonlight Ink & Cryptex**: Interactive UV spotlight postcard that reveals hidden digits for a 4-dial golden cryptex lock.
4. **Chapter IV — The Three Midnight Riddles**: Playful romantic riddles guarding the final vault.
5. **Grand Finale — The 2027 Vault**:
   - Golden wax-seal reveal
   - Full-screen interactive fireworks & click-anywhere sky bursts
   - Personalized New Year love letter
   - Keepsake polaroid gallery (supports optional real photos!)
   - Redeemable 2027 Love Tickets
   - Interactive floating Sky Lantern wish launcher

## Personalizing Before Launch
Open `config.js` in any editor and update:
- `recipientName` (her name or pet name)
- `senderName` (your name)
- `cipher`, `memory`, `uvLock`, `riddles` (you can swap in inside jokes, special dates like `"1402"`, or custom trivia!)
- `finale.letterParagraphs`, `finale.keepsakes`, and `finale.tickets`
- To add real photos to the keepsake cards, create a `photos/` folder inside this directory, drop in `pic1.jpg`, `pic2.jpg`, `pic3.jpg`, and set `imageUrl: "photos/pic1.jpg"` inside `config.js`.

## Launching on Vercel
Because this project uses pure HTML, CSS, and JavaScript (no Node build step required!), you can deploy it in any of these ways:

### Option 1: Vercel Dashboard (Easiest if Git/Node aren't installed yet)
1. Push this folder to a GitHub repository (via GitHub Desktop or uploading files on github.com) **or** install Node.js and run Vercel CLI.
2. Go to [vercel.com/new](https://vercel.com/new), import the repository, leave **Build Command** empty and **Output Directory** as `.`, and click **Deploy**.

### Option 2: Vercel CLI (via PowerShell after installing Node.js)
1. Install Node.js LTS from [nodejs.org](https://nodejs.org/).
2. Open PowerShell in this folder (`new-year-mystery-surprise`) and run:
   ```powershell
   npx vercel --prod
   ```
3. Follow the quick login prompt — Vercel will give you a live `.vercel.app` link you can text to your girlfriend!
