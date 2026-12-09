# 誰是臥底 Who is the Undercover

A party word game for 3 to 12 players, in Chinese and English. Most players share a secret word; the undercover gets a close but different one. Describe your word, bluff, vote, and catch the undercover.

中英對照派對遊戲，3 至 12 人。大部分人拿到同一個秘密詞，臥底的詞相似但不同。描述、偽裝、投票，把臥底揪出來！

## Languages 語言

Every phone chooses its own language with the switch at the top: **中英** (Chinese with English underneath, the default), **中文** or **EN**. The choice is remembered on that phone. All 110 word pairs come in both languages.

## Two ways to play 兩種玩法

- **Everyone on their own phone 每人一部手機.** One player taps **開房 Host a game** and shares the room code or QR code. Everyone else taps **加入遊戲 Join a game**. Each phone shows only its owner's word, and votes are cast and counted on the phones. Needs internet.
- **One phone, pass it round 一部手機輪流傳.** Works with no internet once the page has been opened once (it can be added to the home screen).

## Rules 規則

1. Everyone gets a secret word. Nobody is told whether they are a civilian or the undercover.
2. Each round, everyone describes their word in one sentence without saying it.
3. Everyone votes. The player with the most votes is out and their role is shown. A tie goes to a tie-break vote; a second tie means nobody is out that round.
4. Civilians win when every undercover (and Mr. White) is out. The infiltrators win if they last until only one civilian is left.
5. Optional **Mr. White 白板** gets no word. If voted out, they get one guess at the civilians' word, in Chinese or English, and win if they're right. If the guess means the same thing but isn't an exact match (for example a different name for the same food), the host can tap **其實算答對 Actually, count it as correct**.

## How it works

- Plain HTML, CSS and JavaScript; no build step. Hosted on GitHub Pages.
- `words.js` holds the word bank: one row per pair, `[category EN, category 中文, word A EN, word A 中文, word B EN, word B 中文]`. Add new rows at the end, because saved progress refers to rows by position.
- Own-phone mode uses [PeerJS](https://peerjs.com/) (WebRTC). The host's phone is the referee: it deals the words and sends each player only their own word. PeerJS's free public server is used only to help phones find each other.
- The host's phone needs to keep the game open during play. If a player's connection drops, their phone reconnects on its own. Some VPNs block the connection; turning the VPN off fixes it.

## Security 安全

The game is a web page, so it runs inside the browser's sandbox: it can't install anything, read photos or files, or use the camera, microphone or location. It never asks for any of these, or for passwords or downloads. If a page claiming to be this game ever does, don't allow it.

Protections built in:

- **Strict Content Security Policy.** The page may only run its own scripts and styles from this site and may only connect to this site and the PeerJS connection server. Even if someone slipped code into a player name, the browser would refuse to run it.
- **No outside code at runtime.** PeerJS, the QR library and the Rubik font are copies kept in this repo (no CDNs, no Google Fonts), and `no-referrer` stops room codes leaking to other sites.
- **Everything from other phones is treated as text.** Names and guesses are escaped before display; names are cut to 16 characters and stripped of hidden or direction-changing characters.
- **Checked connections.** The host accepts only plain-JSON links with a valid player ID, checks every vote and action, and cuts off a phone that floods it with messages.
- **Each phone gets only its own word.** The host never sends other players' words or roles until the game is over.
- **Test switches only work on a developer's own computer.** Options for a local test server and the debug hook are ignored on the real site, so a doctored invite link can't redirect a phone to someone else's server.
- **No framing.** The game refuses to run inside another site's frame.

Things to keep in mind:

- Players connected in a game can see each other's IP addresses (a normal part of phone-to-phone links), and the free PeerJS server sees room IDs. Play with people you know.
- Room codes are 4 letters. If a stranger joins your lobby, remove them with × before starting; nobody can join once the game has started.
- The biggest risk is someone changing this repo. Turn on two-factor sign-in for the GitHub account, and keep the Claude GitHub App limited to this repository.

## Testing with a local server

Run a PeerJS server (`npx peerjs --port 9000 --host 127.0.0.1`), serve the site from `localhost`, and open it with `?ph=127.0.0.1&pp=9000&ps=0&ice=0`. Add `ws://127.0.0.1:9000 http://127.0.0.1:9000` to `connect-src` in a test copy of `index.html`. These switches are ignored anywhere other than `localhost`.

## Third-party code

- `vendor/peerjs.min.js`: PeerJS 1.5.5, MIT License, © Michelle Bu and Eric Zhang.
- `vendor/qrcode.js`: qrcode-generator 1.4.4 by Kazuhiko Arase, MIT License.
- `fonts/`: Rubik by Hubert and Fischer, SIL Open Font License 1.1 (see `fonts/OFL.txt`).
