# LoadOut

Material ordering for the Accurate Electric crew. The crew requests material from their phones, the office approves it, and orders go to the supply house by text or email. Every step is tracked and backed up.

**Live app:** https://jscarp9.github.io/material-runner/
**Practice copy (fake data, nothing is shared):** https://jscarp9.github.io/material-runner/?demo

## Who can do what

| Role | What they can do |
|---|---|
| **Admin** (Jake) | Everything. Admin is the only role that can change owners' PINs and roles, and nobody else can edit or remove the Admin. |
| **Owner / boss** | Everything else: dashboard, team, PINs for shop, permissions, shop stock, crew messages, catalog items, backups and restore. |
| **Shop** | Approve and send orders, plus anything the owners turn on under *Who can do what*. |
| **Crew** | Request material, log supply runs, and check in pickups. |

Admins, owners and shop each sign in with their own PIN and can change it in **More > Change my PIN**. Phones stay signed in until someone taps **Switch user**.

## What's in it

- **Full electrical catalog:** conduit, EMT/PVC/rigid/MC fittings, wire and cable, boxes and covers, devices, plates, breakers and gear, strut and hanging hardware, anchors, connectors, grounding, lighting, tape and supplies. Each item lets you pick size, type, color, brand and other options, so orders come out exact. It also has search, favorites, the crew's most-ordered items, recent items, and owner-added shop items.
- **Type it or say it:** "10 sticks 3/4 emt" turns into a clean line item.
- **Home screen to-do list:** the office sees Step 1 (approve), Step 2 (send) and Step 3 (waiting on pickup). Each request shows a progress tracker and one clear next step.
- **One-tap send:** all approved requests for a job merge into one order, with the job number/PO and the address. Send it by text, email, copy or print/PDF, and undo it if needed.
- **Pickup check-in:** the crew checks off what they actually got and can snap the packing slip. Anything missing re-orders itself as urgent.
- **Supply run log:** when the crew buys material themselves, they log the job, the receipt and material photos, what they got, and the total.
- **Shop stock flags:** items the shop already keeps get an "In shop" tag, so nobody buys what's already on the shelf.
- **Crew message:** owners can post a note at the top of everyone's home screen.
- **Owner dashboard:** requests, orders, lines ordered, average request-to-order time, short items, supply runs and receipt totals, top material, totals by job and by person, a full activity history, and CSV exports.
- **Job material report:** a printable or PDF list of everything that went to a job.
- **Simple mode:** bigger text and buttons for anyone who wants it.

## Saving and safety

- Every tap saves to the cloud database (Firebase) right away. The pill at the top shows **Saving…**, then **Saved**. With no signal it says **Offline, saved on phone** and syncs when the signal comes back.
- **Daily backup:** the first time anyone opens the app each day, a full copy is saved. Owners can also **Back up now**, **Download copy**, or **Restore** to any earlier day from **More > Backups and safety**.
- **Nothing can be hard-deleted:** the database rules block deletes. Deleted requests go to Trash, and sent orders can only be undone.

## Setup (already done)
- The Firebase project `material-runner` is on jscarp961@gmail.com: anonymous sign-in, a Firestore database in the US, and the rules in `firestore.rules`.
- The site is hosted on GitHub Pages from `main`.

### Optional: automatic email (EmailJS, free for 200 emails a month)
Without this, Email opens the sender's mail app with the order filled in. To make email fully automatic:
1. Sign up at emailjs.com and add a Gmail service.
2. Create a template with **To** set to `{{to_email}}`, **Subject** set to `{{subject}}`, and **Content** set to `{{{message_html}}}`.
3. Paste the Service ID, Template ID and Public Key into `CONFIG.emailjs` in `index.html`.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app |
| `firestore.rules` | Database rules (copy into Firebase > Firestore > Rules) |
| `manifest.json`, `*.png` | Home screen icon and install info |
