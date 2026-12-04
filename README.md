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

## Testing with a local server

Run a PeerJS server (`npx peerjs --port 9000 --host 127.0.0.1`) and open the page with `?ph=127.0.0.1&pp=9000&ps=0&ice=0`.

## Third-party code

- `vendor/peerjs.min.js`: PeerJS 1.5.4, MIT License, © Michelle Bu and Eric Zhang.
- `vendor/qrcode.js`: qrcode-generator 1.4.4 by Kazuhiko Arase, MIT License.
