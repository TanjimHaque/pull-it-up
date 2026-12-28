# Pull It Up

Send a practice page from your phone or laptop, and it opens on your student's computer.

## Set up the student's computer

1. On this page, choose **Code > Download ZIP** and unzip it. Keep the folder somewhere it won't be deleted.
2. In Chrome, go to `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).
4. On the page that opens, choose **The student's**. Keep the pairing code handy.

Get a parent's OK first.

## Set up yours

- **Laptop:** install it the same way, choose **The tutor's**, and enter the pairing code.
- **Phone:** in this repository, go to **Settings > Pages**, deploy from the `main` branch, then open the web address it gives you and enter the pairing code. The page is public, but useless without the code. Never put the code in this repository.

## Good to know

- The student's computer must be on, with Chrome open. Anything sent in the last 15 minutes opens when it reconnects.
- The extension opens pages and reports that they opened. It can't see the screen, browsing or history.
- Messages pass through [ntfy.sh](https://ntfy.sh), a free public relay, encrypted with the pairing code.
- One send of your own problems holds about 2,800 characters.
- To change the starter buttons, edit `library.js`.
