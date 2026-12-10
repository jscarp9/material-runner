# Material Runner

A material ordering app for the crew. Workers send requests from their phones, the office approves them on one shared board, and orders go to the supply house by text or email. Nothing gets lost on a scrap of paper.

## How it works

1. **A worker sends a request.** They pick the job and add items by typing ("10 sticks 3/4 emt"), talking, tapping the catalog (conduit, fittings, wire, boxes, devices, breakers, hardware) or re-adding recent items. They set when it's needed, choose pickup or delivery, mark it urgent if needed, and attach up to 3 photos.
2. **The office approves it.** Owners and shop see new requests show up live on the Board. They can approve, hold, edit or delete them. Requests made by the office are approved automatically.
3. **The office sends the order.** Under Approved, tap **Send order** on a job. Every approved request for that job is merged into one clean order, with matching items added together. Then pick who gets it and how:
   - **Text** opens Messages with the order filled in, sent from your own number
   - **Email** sends automatically if EmailJS is set up, otherwise it opens your mail app
   - **Text + Email**, **Copy** or **Print / PDF**
   - **Undo** reverses the send for a few seconds afterward
4. **The worker checks it in at pickup.** They check off what they actually got. Anything left unchecked is re-requested right away as an urgent order. This catches the "forgot the connectors" problem.
5. **Everything is tracked.** Each request keeps a full activity log. **Orders** shows every order sent, **Jobs** shows all material that went to each job, and **More** has a CSV export.

## Setup (about 15 minutes, all free)

### 1. Put it on GitHub Pages
1. Create a new repo on GitHub, for example `material-runner`.
2. Upload every file in this folder.
3. In the repo, go to **Settings > Pages**, set Source to **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After about a minute it's live at `https://YOURNAME.github.io/material-runner/`.

It runs in **demo mode** until step 2 is done. In demo mode data only saves on that one phone, so it's good for trying it out.

### 2. Connect the shared database (Firebase, free)
1. Go to https://console.firebase.google.com and click **Create a project**. Analytics can stay off.
2. Turn on sign-in: go to **Build > Authentication > Get started > Sign-in method**, then **Anonymous** and **Enable**.
3. Create the database: go to **Build > Firestore Database > Create database**, choose **Start in production mode**, and pick a US location.
4. In Firestore, open the **Rules** tab. Replace everything with the contents of `firestore.rules`, then click **Publish**.
5. Go to **Project settings** (the gear icon), find **Your apps**, and click the web icon `</>`. Register the app (no hosting needed) and copy the `firebaseConfig` object.
6. Open `index.html`, find `const CONFIG` near the top of the script, and replace `firebase: null,` with your config:
   ```js
   firebase: {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   },
   ```
7. Commit the change. The first time anyone opens the site, a one-time **setup** screen asks for the company name, your name, the office PIN and the supply house contact info.

The free Firebase plan (Spark) covers a crew this size many times over.

### 3. Automatic email (optional, EmailJS, free for 200 emails a month)
Skip this step and Email will open your mail app with everything filled in instead.

1. Sign up at https://www.emailjs.com.
2. Go to **Email Services > Add New Service**, choose Gmail, and connect the company email account.
3. Go to **Email Templates > Create New Template** and set it up like this:
   - **To Email:** `{{to_email}}`
   - **Subject:** `{{subject}}`
   - **Reply To:** `{{reply_to}}`
   - **Content:** switch to the code editor and enter `{{{message_html}}}` (three braces)
4. Copy your **Service ID**, **Template ID** and **Public Key** (found under Account), then paste them into `CONFIG.emailjs` in `index.html`.
5. Optional: under Account > Security, restrict the key to your GitHub Pages domain.

With email set up, the office can also get an automatic email every time a new request comes in. Turn it on in **More > Alerts**.

### 4. Roll it out to the crew
- Text everyone the link. On iPhone they open it in **Safari > Share > Add to Home Screen**. On Android it's **⋮ > Install app**. It opens full screen like a regular app.
- Each person taps their name. Anyone missing can tap **I'm not on the list** to add themselves.
- In **More > Team**, add cell numbers and emails for your dad, the co-owner and the shop. These show up as recipients when sending.
- Add the supply house contact in **More > Company and supply house**.

## Good to know
- **Why texts come from your own phone:** fully automatic texting needs a paid service like Twilio, a server and carrier registration (10DLC). Sending from the approver's own Messages app costs nothing, and the supply house sees a number they already know.
- **Voice:** the Talk button works in Chrome on Android. On iPhone, tap the box and use the mic key on the keyboard, which works just as well.
- **Offline:** once connected, it keeps working with bad jobsite signal and syncs when the signal comes back.
- **Security:** the PIN keeps field workers from approving or sending orders, but it's light protection. Anyone with the link can open the app and pick a name, so only share the link with the crew.
- **Photos** are shrunk before upload (about 100 to 150 KB each), with up to 3 per request.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app |
| `firestore.rules` | Database security rules to paste into Firebase |
| `manifest.json`, `*.png` | Home screen icon and app install info |
