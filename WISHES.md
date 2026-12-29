# Messages in the city

Players can leave one line on the spot where they stand: why they remember the place, or a wish for whoever finds it. The writer sees it at once. Everybody else sees it only after you approve it. This works in Yerevan and on Mount Aragats.

Messages are speech bubbles. Walk up to one and it opens, with the comments other people left under it and a field to add your own. A comment waits for your approval too.

- **Hearts.** One tap on the heart in a bubble, or F on a keyboard. Every comment has a heart too. A heart has no words, so it counts at once. One browser gives one heart to a message or a comment and can take it back.
- **Names.** A message or a comment can have a typed name, no name, or the name and photo of somebody who signed in with Google or Telegram. Nobody has to sign in. Who sends the first comment without a name is asked once who it is from.
- **Photos.** The writer can add one photo from their phone or computer. It waits for your approval with the message.
- **Sharing.** The words stay on the spot after sending. **Share** sends them with a picture of the place, without the player in it. The picture is made in the browser and never sent to the server.
- **Answers.** When somebody comments on your message or likes it, the game tells you on your next visit, or within five minutes while you play, and draws the way there.

## Try it on this computer

1. Run `npm run dev`. It prints the game's address and an **Approve messages** link.
2. In the game stand where you want it and press the yellow **Drop a message here** button. Type in the bubble over your head and send it. It then says "Will be posted live for others shortly."
3. Open the Approve messages link. Your message is under Waiting. After a yes, other players find it as a violet bubble on that spot within a minute. Comments wait in the same list, and each one shows the message it answers. **Find the nearest message** in the same panel leads there.

Signing in is only pretend on your computer: a page asks which made-up person you want to be.

The link ends with your private key. Anybody who has it can approve messages, so keep it to yourself. The messages and the key stay in the `.wishes` folder, which Git ignores.

## Stop somebody who only insults

**No, and mute this writer** refuses the message and everything else that waits from the same writer. For 30 days whatever they send is refused at once and does not reach your Telegram. They get the same thank-you as everybody and are never told. Messages that already had your yes stay.

A writer is known by their browser and by their internet connection, so a private window or another network alone does not help them. Several people can share one connection. A message refused only because of the connection says so under **Refused** on the approval page, and one press puts it in the city. **Unmute this writer** is there too, and under the note in Telegram.

A mute can start from a message of the last two days, because older ones no longer have the codes it needs.

## Approve in Telegram

New messages can come to your own Telegram chat, with **Yes** and **No** under each one. Photos, comments and reported messages come too. This needs the game online, because Telegram has to reach it.

1. In Telegram open **@BotFather**, send `/newbot` and choose a name. It gives you a token. Anybody who has the token controls the bot, so treat it like a password.
2. Give it to the server as a secret called `TELEGRAM_TOKEN`: run `npx wrangler secret put TELEGRAM_TOKEN -c wrangler.game.jsonc`, or add it on the Worker's page at Cloudflare under Settings, Variables and Secrets.
3. Open the approval page, press **Connect Telegram** at the bottom, then **Open Telegram** and **Start**. The link works once and for 15 minutes.

The bot answers only that one chat. `/waiting` shows everything that still needs an answer. After a press the note says what you decided, and one more press takes it back. With more than 30 waiting it sends a number instead of every message. The approval page works as before, and **Stop** there disconnects the chat.


## Let people sign in with Google or Telegram

Install the locked dependencies with `npm ci`. The server checks ID token signatures with `jose` using the selected provider’s public keys. Local sign-in uses temporary test keys.

The buttons appear by themselves once the server has the keys of Google, of Telegram or of both. Signing in only puts a name and a photo beside a comment. There are no accounts to look after. In all the addresses below use your own site instead of `https://your-address`.

**Telegram**

1. In Telegram open **@BotFather** and open its mini app. Choose your bot and then **Login Widget**. If it shows one field for a website, press **Switch to OpenID Connect Login** there. The bot that brings you new messages will do. Give it a name and a picture people recognise, because they see both.
2. Add two allowed addresses, each on its own: `https://your-address` and `https://your-address/wishes/signed/telegram`.
3. The same page shows a Client ID and a Client Secret. Give them to the server as the secrets `TELEGRAM_ID` and `TELEGRAM_SECRET`.

**Google**

1. Open [Google Cloud](https://console.cloud.google.com/auth/overview), make a project and fill in the name of your site, an email for questions, the front page and the privacy page. Choose **External**. People see that email when they sign in, so use one you do not mind showing. Leave the logo out, because Google reviews sites that add one.
2. Under **Clients** create one of the kind **Web application**. Add `https://your-address/wishes/signed/google` under **Authorized redirect URIs**.
3. Give its Client ID and Client Secret to the server as the secrets `GOOGLE_ID` and `GOOGLE_SECRET`.
4. Under **Audience** press **Publish app**. Until then only the people you list there can sign in. The site asks only for a name and a photo, so Google does not have to review it.

Secrets go in with `npx wrangler secret put GOOGLE_ID -c wrangler.game.jsonc` and so on, or on the Worker's page at Cloudflare under Settings, Variables and Secrets. A site with two addresses, such as one with www, needs the addresses of both.

## Tell a writer about answers

Under their own message people find **Tell me when somebody answers**. It works in two ways, and each shows up only when your site can do it. Nobody hears anything without asking, and only answers with your yes are sent.

**Telegram** works as soon as your chat is connected. The button opens your bot, and one press on **Start** there turns the notes on for that message. `/stop` ends all of them. The bot stays silent for everybody else, and only your own chat can approve messages. Give the bot a name and a photo that visitors may see.

**Email** needs a service that sends it. On Cloudflare that is [Email Sending](https://developers.cloudflare.com/email-service/), which asks for the paid Workers plan before it writes to visitors:

1. In the Cloudflare dashboard open Compute, Email Service, Email Sending, and add your domain.
2. Add `"send_email": [{ "name": "EMAIL" }]` to `wrangler.game.jsonc`, and a variable `MAIL_FROM` with the address the emails come from.

The first email only asks whether the address is right, and carries no words of a visitor. Notes start after a press on its button. Every email has a link that stops them.

`npm run dev` has a pretend Telegram and a pretend mailbox at `/wishes/pretend`.

## Emails for updates

While Telegram is connected, people can leave an email under a shared message after they comment, to hear when something new opens. A page of your own can have the same form: send `{ "email": "…", "from": "front", "lang": "en" }` to `/wishes/updates`. Each email comes to your Telegram chat, and that is the only place that has it. Writing to people, and taking somebody off the list when they answer “stop”, is up to you.

The repository includes one fictional example. Use invented examples for development and keep player submissions out of version control.

While `npm run dev` runs, open `/drafts` to edit each one. Only those with a yes go into the game. They live in `community/first-wishes.json`. If you edit that file by hand, run `npm run wishes` afterwards. The code calls every message a wish, from its first version.

## What is stored

- The message, the optional first name and city, the place, the time and your decision.
- The same for a comment, with the message it belongs to instead of a place. When a message is removed, its comments go too.
- For a message or a comment by somebody who signed in, whether that was with Google or Telegram, and a small copy of their profile photo. The copy goes when the message or comment goes. Their name is kept like a typed one. The number of their account is not kept. The browser holds a sealed card with the name for 180 days, or until they press Sign out.
- For somebody who wants to hear about answers to their message, the number of their Telegram chat or their email, the language, the address of the site, and a code made from the random name their browser gave itself, so that their own answers are not sent to them. All of it goes when they stop the notes, delete the message or block the bot. What nobody confirmed goes after a day, the next time somebody writes.
- For an email left for updates, or asked to confirm notes about answers, only a code made from it, for two days, so the same one does not reach you twice and nobody can fill a stranger’s inbox.
- For a photo, the picture itself. The browser draws it again in a smaller size before sending, and the server cuts out everything that is not picture, such as where and when it was taken and with which phone.
- For a heart, the message or comment it belongs to and a code made for that one. Two hearts from the same person look unrelated.
- A code made from the internet address and a secret. It changes every day and is erased after two days, the next time somebody writes. The address itself is never stored.
- Two more codes made the same way, one from the internet address and one from a random name the browser gave itself. They are how a mute knows a writer. They do not change every day, and are erased after two days too. If you mute a writer, their two codes stay for the 30 days of the mute.
- Refused messages and comments are deleted after 30 days in the same way, and their photos after one day.

If you connect Telegram, a copy of each new message, its first name, city and photo goes to your chat there. When a message has no photo of its own, the chat shows the profile photo of its writer instead. When it has both, the profile photo is on the approval page. When the writer removes the message, the bot queues the copy and all its comments for deletion. Keep the five-minute timer in `wrangler.game.jsonc` enabled to finish long threads and retry temporary failures. Telegram lets a bot delete only what is younger than two days, so after that it takes out the words and an older photo stays until you delete it.

A refused message keeps its note, so you can still change your mind. When the message is deleted after 30 days, the bot takes the words out of the note too and leaves one line that says there was a No. Its photo stays in the chat until you delete it, so say that wherever you tell people what you keep.

The message service hears nothing until somebody leaves, likes, reports or removes something, or opens a link to a message. A link can carry the words of a message that waits for your yes. Anybody can change a link, so the page and the game first ask the service whether the message has the same words, and show nothing when it does not. The service does not keep what it was asked. Players who left a message ask every five minutes whether it has answers. It downloads the list of spots once at the start, and the words of a message and its comments only when it is opened. Opening a 2026 highlight loads its picture from the publisher’s site, and pressing play loads YouTube, so those sites see the visit like any other.

A site built with a PostHog key also counts visits (see the README). It counts that a message was written, read or shared, and never its words, name, place or number. Turn on “Discard client IP data” in the PostHog project, so addresses are not kept there either.

## Limits

They are at the top of `server/wishes.js`.

- 120 characters for a message and 40 for the name and city.
- 100 characters for a comment, 40 comments a day from one internet connection, and the newest 30 under each message.
- One photo in a message, up to 220 KB after shrinking, 8 photos a day from one internet connection and 1,200 in the city.
- 400 hearts a day from one internet connection.
- 40 emails for updates or notes a day from one internet connection, and 300 from everybody. At most 3 of them ask the same address to confirm notes.
- 5 notes a day about answers to one message, in each way. This one is at the top of `server/answerNotes.js`.
- No limit on messages in one browser. 200 a day from one internet connection, so a script cannot fill the waiting list.
- Three different people reporting a message take it down until you check it again. For a message with a photo one report is enough.
- At most 4 messages near one spot and 400 in the city. The choice changes every day.

## Put it online

Without a server the game still has the highlights and the first messages. The buttons for writing one stay hidden.

`server/worker.js` runs the same code on Cloudflare Workers with a D1 database, next to the game itself.

1. Choose a unique Worker name in `wrangler.game.jsonc`. The example deploys to your own workers.dev address. To generate social previews, set `YEREVAN_URL` in the build environment to that HTTPS address with a trailing slash.
2. Sign in with `npx wrangler login`. Run `npx wrangler deploy -c wrangler.game.jsonc` from a checkout with the dependencies installed. Wrangler builds the game and provisions D1.
3. Before sharing the site, run `npx wrangler secret put APPROVE_KEY -c wrangler.game.jsonc` and `npx wrangler secret put SALT -c wrangler.game.jsonc`. Use separate long random values from a password manager. Requests to the API require a configured server. To count saved messages in PostHog too, set the variables `COUNTING_HOST`, such as `https://eu.i.posthog.com`, and `COUNTING_KEY`, the public project key.
4. Visit `https://your-address/wishes/approve` and enter the approval key. Check your queue before announcing the site. Keep the key private.

Leave Cloudflare's request logs off. The game promises that the message service does not keep addresses.

Any other host works too. `wishServer` in `server/wishes.js` needs only a small SQL database and a web request. `server/local.mjs` shows how to run it with Node.
