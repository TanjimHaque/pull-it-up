# Pull It Up

Send a practice page from your phone or laptop, and it opens on your student's computer.

Built for tutors: instead of telling a student which site to find, you type a topic, paste a link or tap a button, and the work appears on their screen.

## What it looks like

**1. You pick what to work on.** Type a topic or paste a link, add a note if you like, and send.

<img src="docs/tutor-send.png" width="320" alt="The tutor's page, with a topic, a note, one-tap buttons and a message saying the last page is open on the student's computer">

**2. Or send your own problems.** Paste in problems from ChatGPT, Claude or DeepSeek.

<img src="docs/tutor-problems.png" width="320" alt="The form for pasting your own practice problems">

**3. It opens on the student's computer.** Your page then tells you it's open.

<img src="docs/student-practice.png" width="640" alt="Three Pythagorean theorem problems shown on the student's computer">

**The student's computer is set up once,** with a pairing code that links it to you. The code below is only an example.

<img src="docs/student-setup.png" width="640" alt="The student's setup page, with a pairing code and Pause, Make a new code and Start over buttons">

## How it works

```mermaid
sequenceDiagram
    participant T as Tutor's page
    participant R as Relay (ntfy.sh)
    participant S as Student's Chrome extension
    S->>R: Waits for messages
    T->>R: Sends an encrypted message
    R->>S: Passes it along
    S->>S: Opens the page in a new tab
    S->>R: Sends back "opened"
    R->>T: "It's open on his computer"
```

1. **Pairing.** The student's extension makes a random code. You enter it once on your page. The code sets which channel both sides use and encrypts every message.
2. **Choosing the page.** A link opens as is. A topic with a starter page, such as geometry, opens that page. Any other topic opens a Khan Academy search.
3. **Sending.** Your page encrypts the message and hands it to the relay. The relay can't read it, and the extension ignores anything not made with your code.
4. **Opening.** The extension opens the page, shows your note as a notification, and reports back. If nothing comes back within 15 seconds, your page tells you.

## Set up the student's computer

1. On this page, choose **Code > Download ZIP** and unzip it. Keep the folder somewhere it won't be deleted.
2. In Chrome, go to `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).
4. On the page that opens, choose **The student's**. Keep the pairing code handy.

Get a parent's OK first.

## Set up yours

- **Laptop:** install it the same way, choose **The tutor's**, and enter the pairing code.
- **Phone:** in this repository, go to **Settings > Pages**, deploy from the `main` branch, then open the web address it gives you and enter the pairing code. The page is public, but useless without the code. Never put the code in this repository.

## Staying safe

- Treat the pairing code like a password. Anyone who has it can open pages on the student's computer.
- If the code gets out, click the extension's icon on the student's computer and choose **Make a new code**. The old one stops working right away.
- Don't put a pairing code or a student's name in this repository, its issues or screenshots.
- On a shared computer, choose **Disconnect this page** when you're done.

## Good to know

- The student's computer must be on, with Chrome open. Anything sent in the last 15 minutes opens when it reconnects.
- The extension opens pages and reports that they opened. It can't see the screen, browsing or history.
- Messages pass through [ntfy.sh](https://ntfy.sh), a free public relay, encrypted with the pairing code.
- One send of your own problems holds about 2,800 characters.
- To change the starter buttons, edit `library.js`.
