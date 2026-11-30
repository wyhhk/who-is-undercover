# Who is the Undercover

A party word game for 3 to 12 players. Most players share a secret word; the undercover gets a close but different one. Describe your word, bluff, vote, and catch the undercover.

## Two ways to play

- **Everyone on their own phone.** One player taps **Host a game** and shares the room code or QR code. Everyone else taps **Join a game**. Each phone shows only its owner's word, and votes are cast and counted on the phones. Needs internet.
- **One phone, pass it round.** Works with no internet once the page has been opened once (it can be added to the home screen).

## Rules

1. Everyone gets a secret word. Nobody is told whether they are a civilian or the undercover.
2. Each round, everyone describes their word in one sentence without saying it.
3. Everyone votes. The player with the most votes is out and their role is shown. A tie goes to a tie-break vote; a second tie means nobody is out that round.
4. Civilians win when every undercover (and Mr. White) is out. The infiltrators win if they last until only one civilian is left.
5. Optional **Mr. White** gets no word. If voted out, they get one guess at the civilians' word and win if they're right.

## How it works

- Plain HTML, CSS and JavaScript; no build step. Hosted on GitHub Pages.
- Own-phone mode uses [PeerJS](https://peerjs.com/) (WebRTC). The host's phone is the referee: it deals the words and sends each player only their own word. PeerJS's free public server is used only to help phones find each other.
- The host's phone needs to keep the game open during play. If a player's connection drops, their phone reconnects on its own.
- The word bank is 110 English pairs, made in advance by AI.

## Testing with a local server

Run a PeerJS server (`npx peerjs --port 9000 --host 127.0.0.1`) and open the page with `?ph=127.0.0.1&pp=9000&ps=0&ice=0`.

## Third-party code

- `vendor/peerjs.min.js`: PeerJS 1.5.4, MIT License, © Michelle Bu and Eric Zhang.
- `vendor/qrcode.js`: qrcode-generator 1.4.4 by Kazuhiko Arase, MIT License.
