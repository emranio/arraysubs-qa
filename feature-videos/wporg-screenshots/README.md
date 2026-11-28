# WordPress.org listing screenshots

Captures `arraysubs/.wordpress-org/assets/screenshot-1.jpg` to `screenshot-10.jpg` from the local
store (http://localhost:10013) with the headless shell, at 1280x800 CSS px and 2x (2560 px wide).
Keep the set at 10 or fewer. Captions live in `arraysubs/readme.txt` under `== Screenshots ==`, in the same order.

```bash
cd "/Users/emran/Local Sites/wp-test2/app/public/wp-content/plugins/qa/feature-videos/wporg-screenshots"
node shoot.mjs shots.json /tmp/wporg-shots            # all
node shoot.mjs shots.json /tmp/wporg-shots 03-box      # one
```

Then copy the files in `shots.json` order to `screenshot-N.jpg`.

- Sends `fv_clean=1` (Brightside Market store name, cleaned demo names) and `fv_clip=wporg-shots`
  (`clips/overrides/wporg-shots.json`: currency on the left). Real data is never changed.
- Shot options: `as` (user id, 0 = guest), `click`, `hide` (CSS), `hideText`, `js`, `scrollTo` +
  `scrollOffset`, `h`, `dpr`, `fold` (collapse the admin menu), `clip`, `full`, `dump` (debug).
- Data used (seeded, see memory `wp-test2-marketing-seed-data`): subscription 26059 (Emery Hayes,
  user 61), box customer 1056, products 32818 (Herbal Tea Club) and 32093 (Creative Studio Membership).
