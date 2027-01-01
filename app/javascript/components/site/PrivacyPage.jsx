import React, { useEffect } from "react";
import { ShieldCheck } from "lucide-react";

// The privacy policy (/privacy, PrivacyController). Keep it true to the code: when a feature
// starts collecting something new, or a cookie or outside service is added, change this page
// (and UPDATED) in the same change.
const UPDATED = "January 1, 2027";

const SECTIONS = [
  ["short-version", "The short version"],
  ["anonymity", "Anonymity"],
  ["what-we-collect", "What we collect"],
  ["who-sees-what", "Who sees what"],
  ["cookies", "Cookies and browser storage"],
  ["outside-services", "Outside services"],
  ["email", "Email"],
  ["what-we-dont-do", "What we don't do"],
  ["deleting", "Keeping and deleting"],
  ["your-choices", "Your choices"],
  ["children", "Children"],
  ["changes", "Changes and contact"],
];

const COOKIES = [
  ["_acid_test_session", "Keeps you signed in while you use the site and protects forms from being sent by other sites.", "Until you close the browser"],
  ["remember_user_token", "Keeps you signed in between visits. “Remember me” is ticked unless you untick it, and signing in with Google or Apple (or in the iPhone and Android apps) always keeps you signed in.", "3 months after your last visit, or until you sign out"],
  ["apple_sign_in", "Checks that the answer from Apple's page belongs to the Sign in with Apple you started and, when you link Apple from Account settings, which account it's for. Removed once used.", "10 minutes"],
  ["group_ask, group_invite", "Remembers the group you asked to join or were invited to while you sign in or sign up. Removed once used.", "30 days"],
  ["event_rsvp_…", "Lets you change your RSVP to an event if you answered without an account.", "Until you clear it"],
  ["hb_voter", "Lets you change your answers to a poll or schedule poll if you voted without an account.", "Until you clear it"],
  ["hb-spa", "Only for site admins who turn it on: tries a new version of the site's pages in this browser before everyone gets it.", "1 year, or until turned off"],
];

const STORAGE = [
  ["theme", "Light, dark or system appearance"],
  ["findMeeting.view", "List or map view in Find a meeting"],
  ["doc-paper", "Page color in the document editor"],
  ["reading-text-size", "Text size you picked for meeting readings and service readings"],
  ["hosting-text-size", "Script text size in HostDeck"],
  ["hosting-share-size", "Text size of a service reading opened to share on screen"],
  ["questScreenName, questChime, questIntro", "Your screen name, sound setting and whether the one-minute intro plays in The Acid Quest"],
  ["questLook, questNickname, questParty:CODE", "The Acid Quest character you made, the nickname you joined a party with, and the key that keeps you in that journey's party"],
  ["installNudge.dismissed", "That you closed the “Add RecoveryBot to your home screen” card"],
  ["hb-day-count-seen", "The day your day count last popped up, so a milestone celebration shows once that day"],
  ["hb-share-identity", "Whether you last shared on a reading as \u201CA member\u201D or under your name, so the next share starts the same way"],
  ["hb-device-token", "In the iPhone and Android apps, once you turn on notifications: the address Firebase gave this install, so turning them off or logging out can tell us which phone to stop"],
  ["hb-shell, hb-launched", "In the iPhone and Android apps, only while the app is open (session storage): a copy of the menus from the last page, drawn while the next one loads, and that the loading screen has already shown"],
  ["hb-app-reloaded", "Only while the site is open (session storage): that a page already reloaded once because part of it didn't load, so it doesn't keep trying"],
  ["hb-widget-key", "In the iPhone and Android apps: what the home-screen widgets were last given, so they're only redrawn when your sobriety date or favorite chip changes"],
];

function H2({ id, children }) {
  return <h2 id={id} className="scroll-mt-24">{children}</h2>;
}

// On phones each row becomes its own small card (name on top, the rest labeled
// under it), since three columns leave the middle one a few words wide.
function Table({ head, rows }) {
  return (
    <div className="not-prose my-4 overflow-x-auto rounded-xl ring-1 ring-neutral-200 dark:ring-neutral-800">
      <table className="w-full text-left text-sm max-sm:block">
        <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-slate-500 max-sm:hidden dark:bg-neutral-900 dark:text-neutral-400">
          <tr>{head.map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 max-sm:block dark:divide-neutral-800">
          {rows.map((row) => (
            <tr key={row[0]} className="align-top max-sm:block max-sm:py-2">
              {row.map((cell, i) => (
                <td key={i} data-label={i > 0 ? head[i] : undefined}
                  className={`px-3 py-2 max-sm:block max-sm:!border-0 max-sm:py-1 ${i === 0 ? "whitespace-nowrap font-mono text-xs text-slate-800 max-sm:whitespace-normal max-sm:break-all max-sm:font-semibold dark:text-neutral-200" : "text-slate-600 max-sm:before:mr-1.5 max-sm:before:text-xs max-sm:before:font-semibold max-sm:before:uppercase max-sm:before:tracking-wide max-sm:before:text-slate-400 max-sm:before:content-[attr(data-label)] dark:text-neutral-300"}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PrivacyPage({ turnstile = false, google = false }) {
  // The page draws after load, so a link to a section (/privacy#deleting) scrolls once it's there
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  const contact = <a href="/contact">the Contact page</a>;

  return (
    <div className="bg-slate-50 dark:bg-neutral-950 min-h-[calc(100vh-56px)] px-4 py-10 sm:py-14 !font-sans [&_*]:!font-sans">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[14rem_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 space-y-1 text-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-neutral-400">On this page</p>
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="block rounded-lg px-2 py-1 !text-slate-600 !no-underline hover:bg-white hover:!text-slate-900 dark:!text-neutral-400 dark:hover:bg-neutral-900 dark:hover:!text-white">{label}</a>
            ))}
          </nav>
        </aside>

        <article className="prose prose-slate max-w-none [&_p]:!text-left [&_li]:!text-left dark:prose-invert prose-headings:font-semibold prose-a:text-accent dark:prose-a:text-accent-light prose-h2:mt-10 prose-h2:text-xl">
          <div className="not-prose mb-8 flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-tint text-accent dark:bg-accent/30 dark:text-white">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <div>
              <h1 className="!m-0 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Privacy policy</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">Last updated {UPDATED}</p>
            </div>
          </div>

          <p className="lead">
            RecoveryBot is a free set of tools for people in recovery and the groups they belong to, run by HMBLBOT. People in
            Alcoholics Anonymous and other twelve-step programs value their anonymity, so we try to collect as little as we can,
            show it to as few people as we can, and tell you plainly what happens to it.
          </p>
          <p>
            RecoveryBot isn't part of, or endorsed by, Alcoholics Anonymous World Services, Inc. or any AA intergroup.
          </p>

          <H2 id="short-version">The short version</H2>
          <ul>
            <li>You can use the Topicificator, the readings and Find a meeting without an account. We don't need your real name.</li>
            <li>Profiles, notes, highlights and member lists are only ever shown to signed-in members, never to the public web or search engines.</li>
            <li>Your 10th step inventories, gratitude lists and chips are only ever shown to you, unless you choose up to five favorite chips to show on your profile.</li>
            <li>We don't sell or rent anything about you, show ads, or use advertising trackers.</li>
            <li>We don't use cookies to track you. The few cookies we set keep you signed in and make forms work, so there's no cookie banner.</li>
            <li>You can delete your account yourself from your profile page.</li>
          </ul>

          <H2 id="anonymity">Anonymity</H2>
          <p>
            Please sign up with a first name and last initial, or any name your group knows you by. Your email address is never shown
            to other members. If you add a sobriety date it stays hidden unless you switch on “Show my sobriety date”.
          </p>
          <p>
            Groups keep records here: minutes, decisions, service positions, host schedules and treasurer reports. Those records can
            name members, so we ask the people who keep them to follow their group's anonymity practices: first names only, and nothing
            said in a meeting that wasn't meant to leave the room.
          </p>
          <p>
            A group's page, which anyone can see, lists its meetings with the name of who hosts and co-hosts the next one, as the group
            wrote it on its host schedule. Each group can turn that off in its settings.
          </p>

          <H2 id="what-we-collect">What we collect</H2>
          <h3>Things you give us</h3>
          <ul>
            <li><strong>Your account:</strong> name, email address and password. The password is stored only as a one-way hash; nobody can read it. We email you a link to confirm the address before you can sign in.{google && <> If you sign up or log in with Google instead, Google tells us your email address (and that it's confirmed), your name and an id for your Google account. We keep the address, your first name and last initial, and the id, which links the Google account to yours. We don't get your Google password, contacts or anything else, and we don't use your Google picture.</>} If you use Sign in with Apple, Apple tells us an id for your Apple account and an email address, which can be a private relay address that forwards to you if you chose “Hide My Email”, and, the first time only, your name. We keep the address, your first name and last initial, and the id. The apps' own sign-in sheets work the same way. You can link Google or Apple to your account, or unlink them, in Account settings under Ways to sign in; we email you when one is linked, and unlinking Apple tells Apple to disconnect it.</li>
            <li><strong>Your profile:</strong> username, picture, a short bio, an optional sobriety date, and how you lay out your profile page.</li>
            <li><strong>Notes and highlights:</strong> passages you highlight in the library, notes you write on them, and notes on your timeline (with up to six pictures). Each one has its own visibility (see below).</li>
            <li><strong>10th step inventories and gratitude lists:</strong> what you write in the 10th step (your yes or no to each question and your notes) and your gratitude lists, one of each a day, with the day they're for. If you change your 10th step questions, we keep your questions too, and each night keeps the questions it was written with. Only you can read them on the site: not your groups, not the people you follow, and not your sponsor unless you send one to them (see Sponsorship). No admin page shows them; the few people who run RecoveryBot could reach them in the database, like anything stored, but we don't look. <em>Share</em> on a list or a 10th step only makes text on your own device for you to copy or send yourself: we don't send it, keep a copy, or note that you shared. The link at its top is the same for everyone, so it tells whoever opens it nothing about you or what you wrote.</li>
            <li><strong>Chips:</strong> the chips you earn are worked out from your sobriety date, the inventories and gratitude lists you've written (how many, and how many days in a row), and the meetings you joined. To count a meeting, we note when you click a meeting's Join button in the half hour before it starts: the meeting and its start time, nothing about the call itself. We also keep which chip you put on top when two mark the same milestone, and the favorites you picked and whether they show on your profile (off unless you turn it on).</li>
            <li><strong>Chips a group gives:</strong> a group's hosts, host coordinators and admins can give someone a chip. We keep who gave it, from which group, to whom, the milestone, the date and any note. If it's sent to an email address with no account yet, we keep that address and email it one link to claim the chip; the chip is added to the account made with that address. When giving one, they can find people in the group by name or email (they see names, not addresses); someone outside the group is only found if they type that person's whole email address. The group's hosts and admins can see the chips the group has given and whether they've been claimed, and can take one back.</li>
            <li><strong>Step work:</strong> the worksheets you start under Steps (like a 4th step inventory or an amends list): your copy of the worksheet with any changes you make to it, what you write in it, whether it's done, and when you worked on it. What you write is encrypted in our database, and only you can read it on the site. Earlier steps' names and answers are only offered back to you, in your own later worksheets. Deleting a worksheet, or your account, deletes it. <em>Share a blank copy</em> shares only the worksheet itself (its sections and wording, with your changes), never what you wrote in it: suggested to a sponsee, we keep it with the sponsorship until they start it, set it aside, or the sponsorship ends; shared with a group, we keep it, who shared it and its note until the person who shared it or a group admin takes it down, and the group's members can see it. A sponsor or sponsee can also mark which step the sponsee is on, and a sponsor can nudge a sponsee about their step work (at most once a day, with an optional short note); we keep the step, when they last nudged and the note with the sponsorship. On each worksheet you can turn on a reminder (we keep the time, the days and the day it last went out) and <em>Send to my sponsor as I write</em> (off unless you turn it on): while it's on, each time the worksheet saves we send its text to your sponsors in place of the copy they haven't opened yet, and keep when it was last sent. <em>Share a link</em> on a worksheet turns on its own link, protected by a password you choose: we keep a random code for the link, the password only in scrambled (hashed) form so we can't read it, when you turned it on and when it was last opened. Anyone with the link and the password can read that worksheet and everything in it, without an account, until you turn the link off or make a new one. The QR codes for invite links and worksheet links are drawn in your browser; nothing is sent anywhere to make them.</li>
            <li><strong>Sponsorship:</strong> if you link up with a sponsor or a sponsee, we keep who sponsors whom, since when, and whether it's waiting, active, turned down or ended (and by whom), with the short note sent when asking. A sponsor's invite link is a random code that's only made when they ask for one; making a new one retires the old one. Being linked shares nothing by itself. When a sponsee sends a gratitude list, 10th step or step work to their sponsor, we keep a copy of the text as it read when they sent it (encrypted in our database), when it was sent and read, and the one short note the sponsor leaves on it. Only the two of them can read it. The sponsee can take it back, and when either of them ends the sponsorship (or blocks the other), everything that was sent is deleted. Their own lists stay theirs.</li>
            <li><strong>Available to sponsor:</strong> if you turn on <em>Offer to sponsor</em>, we keep that it's on, your note, the picks you chose (who you'll sponsor and how you work), the languages you list, how many sponsees you'll take, and whether to show your time sober (worked out from your sobriety date; off unless you turn it on). Your offer is only shown to people signed in who are in one of your groups, in groups that list sponsors (a group's admins can turn this off), and never to anyone you've blocked or who has blocked you. It shows under Find a sponsor and on the Members tab of those groups, where a green check by your name says you're available. It stops showing when you turn it off or have as many sponsees as you said. Anyone who can see it can report it, and a site admin can stop you offering; we keep when and who did.</li>
            <li><strong>Follows:</strong> who you follow and who follows you.</li>
            <li><strong>Reminders:</strong> if you turn on the daily gratitude or 10th step reminder, we keep whether each is on, the time you picked, the day it last went out, and your time zone as your browser reports it (like “America/Phoenix”), so the reminder comes at your time. Turning a reminder off stops it.</li>
            <li><strong>Notifications on your devices:</strong> if you turn on notifications for a phone or computer, we keep the address your browser's push service gave it, the keys that encrypt what we send, and the browser and device type (like “Safari on iPhone”) so you can tell your devices apart. In the iPhone and Android apps we keep the address Firebase gives that install instead, with whether it's an iPhone or Android phone and the app's version. Turning them off, removing the device in your settings, or logging out on that device deletes it.</li>
            <li><strong>Widgets in the iPhone and Android apps:</strong> if you add the day count or chip widget, the app keeps your sobriety date and a picture of your favorite chip on your phone for it. They stay on the phone, and signing out of the app clears them. A widget on your Home Screen or Lock Screen can be seen by anyone who looks at your phone.</li>
            <li><strong>App lock in the iPhone and Android apps:</strong> if you turn on the app lock (Account settings, This phone), the app asks for Face ID, Touch ID, your fingerprint or face, or your phone's passcode before it opens. Your phone checks it and only tells the app whether it matched: your face, fingerprint and passcode never reach the app or us. The app keeps whether the lock is on and when it locks on your phone, and nothing about it is sent to us. Signing out turns it off.</li>
            <li><strong>Reactions, comments and reposts:</strong> the Like, Love or Hugs you give a note or comment, comments you write on notes, and notes and highlights you repost to your timeline.</li>
            <li><strong>Pictures to share:</strong> <em>Share as a picture</em> on your own highlight or note draws a picture of its words on our server, with the fonts we host; nothing is sent to another company to make it. We keep the drawn picture for a while so it's quick next time, and it only has your name on it if you tick <em>Add my first name</em>. Where it goes after that (Instagram, Messages, your photos) is up to you.</li>
            <li><strong>Notes on someone's page:</strong> a note you write on the profile of someone you follow (or who follows you) is kept like your other notes, and also says whose page it's on. They're told, and they can take it off their page.</li>
            <li><strong>Group chat:</strong> messages you post in your groups' chat channels (with any pictures and files you attach), when you posted and changed them, and how far you've read in each channel (so we can show what's new). We also keep each channel's name, what it's for, who added it and who's in it.</li>
            <li><strong>@ mentions:</strong> when you @ mention someone, or a role like @hosts, in a chat message, note, comment or highlight note, we keep who it meant and who we told, and send them a notification. People are only told about things they can already read.</li>
            <li><strong>Reports and blocks:</strong> if you report someone to the site admins, we keep your report, who it's about, and a copy of what they wrote, so it can still be read if they delete it. If a group's admins block someone, we keep who was blocked from which group, and by whom. If you block someone yourself, we keep that you blocked them, so their notes, comments and chat messages stay hidden from you and you aren't told about what they do. They aren't told you blocked them.</li>
            <li><strong>Shares on readings:</strong> what you write under a reading, and whether it shows your name or just says “A member”. Either way we keep which account wrote it, so you can edit or delete it, it goes when your account does, and blocks, reports and limits on posting still work. An anonymous share never shows who wrote it to anyone else: not to members, not to the reading's poster who approves it, not to group or site admins on any page, and not in notifications. The few people who run RecoveryBot could reach that link in the database, like anything stored, and would look only if the law required it or to protect someone's safety. We also keep whether each share is waiting, approved or declined, who approved or declined it and the reason they gave, and when it was edited. Replies to shares are kept the same way, each with its own choice of name, and go when the share they answer is deleted. If you react to a share, we keep who reacted how, but everyone, the writer included, only sees how many. If you mute someone from a share, we keep that you muted them, without showing you who they are; their shares stay hidden from you until you unmute everyone. If a site admin pauses someone's sharing after a report, we keep until when. <em>Also post to my timeline</em> (only for a share under your name) makes a timeline note with your share's words and a link to the reading, seen by whoever sees your notes. <em>Move to the reading's shares</em> on a note copies its words into a share and deletes the note if you leave that ticked. If a reading's poster turns shares off, we keep that with the reading. What you write in a share is kept out of our server logs.</li>
            <li><strong>Comments turned off:</strong> if you turn off comments on a note, we keep that setting with the note.</li>
            <li><strong>Link previews:</strong> when a note or chat message has a link, our server visits that page to read its title, description and picture, and keeps them (with a copy of the picture) with your note or message. The other site sees a visit from RecoveryBot, not from you or the people reading it.</li>
            <li><strong>Groups:</strong> the groups you join or ask to join, your role (member, admin, record keeper, host scheduler, treasurer), and the meetings you host or cover. While you have a meeting's HostDeck open, the group's other hosts see that you're there and what you're on, and what you did in it (like copying a chat posting) is kept with that meeting's date.</li>
            <li><strong>Group records:</strong> documents, decisions, business meeting agendas and minutes, elected officials, host schedules and treasurer reports that members write for their group.</li>
            <li><strong>Events:</strong> events you create, and RSVPs. If you RSVP without an account we ask for a name and email address so we can send you the event's updates.</li>
            <li><strong>Polls and schedule polls:</strong> your answers, and a name if you vote without an account. Polls record who voted for what: the people running a poll (whoever made it, and its group's admins and record keepers) can see your name next to your answer. A poll can also be set to show names to its group's members, or to everyone who can see its results, and a poll open to guests can be set not to ask for a name at all. To stop the same person voting twice without an account, we keep a scrambled (hashed) form of your IP address with the vote, not the address itself.</li>
            <li><strong>Court attendance verifications:</strong> when a group signs one, the name and email of the person who attended, the meeting, its date and topic, and who signed it. A copy is emailed to that person and to the group.</li>
            <li><strong>Readings and reports:</strong> readings you add to the shared archive, and any problems you report in the library's text.</li>
            <li><strong>The Acid Quest:</strong> a screen name and your progress in the game. If you make a character (colors, a hair style, eye shape, outfit, hat and an extra like glasses), it's kept on your device, or on your account if you're signed in and choose to save it there. If you join someone's journey as part of the party from your phone, we keep the nickname you type, your character and which road you tapped at the fork on screen, with a random key that only your browser holds. No account is needed and nothing else about you is kept. The Guide can see the nicknames and remove anyone. Party members are deleted when the journey ends, or a day after they joined, whichever comes first. Nothing anyone says on a call is recorded.</li>
            <li><strong>Messages to us:</strong> what you send through the Contact page (your name if you give one, your email and your message) is emailed to us and kept so the people who run the site can answer it. Ask us if you'd like it deleted afterwards.</li>
            <li><strong>Asking to try the app early:</strong> if you ask to test the iPhone or Android app, we keep your name, the email address on your Apple ID or Google account, which phone you have and any note you add, so the people who run the site can add you to the test. Ask us if you'd like it deleted afterwards.</li>
          </ul>
          <h3>Things we record when you visit</h3>
          <ul>
            <li>
              <strong>Visit statistics:</strong> which pages are viewed, the browser and device type, the site that linked you here, and a rough
              location (city, region and country) worked out from your IP address. We cut off the last part of every IP address before
              saving it, and we don't use a cookie to recognize you. If you're signed in, the visit is linked to your account so we can see
              when you were last active. Only site admins see these statistics, and only as totals.
            </li>
            <li>
              <strong>Bot check:</strong> the sign-up, contact and app tester forms have an “I'm not a robot” box.{" "}
              {turnstile
                ? "It's run by Cloudflare Turnstile (see Outside services)."
                : "Ticking it has your browser solve a small math puzzle we made, which takes a second or two. It runs on your device; nothing about you is sent anywhere, and we only check the answer."}
            </li>
            <li><strong>Server logs and errors:</strong> our server keeps short technical logs (including IP addresses) to keep the site running. When something breaks, an error report goes to our own error tracker; it doesn't include your IP address.</li>
          </ul>
          <h3>Things that come from elsewhere</h3>
          <ul>
            <li>
              <strong>AA Intergroup meeting list:</strong> Find a meeting copies the public meeting directory published by the Online
              Intergroup of AA. It's information about meetings, not about you, and we don't send them anything.
            </li>
            <li>
              <strong>Local meeting lists:</strong> in-person meetings in Find a meeting come from the public meeting lists that local
              AA intergroups publish, which our admins import. That's information about meetings too, and nothing about you goes to them.
              A meeting's address opens your own maps app (Apple Maps, the one you chose on Android, or Google Maps in other
              browsers); nothing is sent to them unless you open it.
            </li>
            <li>
              <strong>Meeting maps:</strong> the little map on a group's page is drawn by our server from OpenStreetMap. To draw it,
              our server sends the meeting's address (never anything about you) to OpenStreetMap's address lookup and fetches their
              map pictures. Your browser only loads the finished picture from us.
            </li>
          </ul>

          <H2 id="who-sees-what">Who sees what</H2>
          <ul>
            <li><strong>The public web:</strong> the home page, the tools, Find a meeting, published events, and the parts of a group's home page that its admins choose to show visitors. Profiles are never public.</li>
            <li><strong>Signed-in members:</strong> profiles, and notes or highlights set to <em>Members</em>. Notes set to <em>Followers</em> are only seen by people who follow you; <em>Private</em> ones (the default) only by you. Highlights are private until you share one to your timeline. Highlights you share by link can be opened by anyone with that link, and the apps that show link previews (Messages, Facebook, Slack...) get a picture of its quote and note, without your name. Without the link, nobody can get the highlight or its picture. Anyone who can see a note sees its comments, and who reacted to it and how. Only notes and highlights set to <em>Members</em> can be reposted, and when you narrow or delete one, its reposts go too.</li>
            <li><strong>Only you:</strong> your 10th step inventories, gratitude lists and chips (except the favorite chips you choose to show on your profile, which members who can see your profile see), and notes set to <em>Private</em>.</li>
            <li><strong>Your groups:</strong> members of a group see its member list, its members-only pages and records, and notes you share to it. Record keepers and admins of the group see drafts and everything else the group keeps. A group can share one of its decisions by link (its officers by default, or whoever its admins choose): anyone with that link can then read the decision's title and outcome, and what the group chose to show (by default the wording, vote count and minority opinion; who moved and seconded it only if the group turns that on). Notes and the meeting are never shown. We keep a random code for the link, who turned it on and when, until a record keeper turns it off. Search engines are told not to list it.</li>
            <li><strong>Group chat:</strong> what you post in a channel is seen by the people in that channel: everyone in the group for most channels, or only the group's admins and the roles and people a channel is limited to. Pictures and files in a message are only handed to people in that channel, through links that stop working after a few minutes. A group's admins can delete any message. Typing in a channel briefly shows "is typing" to the others there; that isn't stored.</li>
            <li><strong>Shares on readings:</strong> only signed-in members, never the public or the hosting screen shown in a meeting. On a group's reading, only that group's members and hosts. A share shows to others once the reading's poster (or the group's admins, or a site admin) approves it; until then, and if it's declined, only you and they see it. Notifications about shares never include their words: a reply shows the name its writer chose ("A member" if anonymous), and a reaction says "Someone". Reading cards show how many shares a reading has, only to people who can see them.</li>
            <li><strong>Notes on someone's page:</strong> seen as you choose when you write it: just the two of you, your followers, or Members. The person whose page it's on always sees it.</li>
            <li><strong>Site admins:</strong> reports about people, with the copy of what was reported.</li>
            <li><strong>Site admins:</strong> the few people who run RecoveryBot can see what's stored, to fix problems and answer requests. We don't browse your things without a reason.</li>
          </ul>
          <p><strong>Search engines</strong> (Google, Bing and the like) may list only a few pages: the home page, About, the Docs, Find a meeting, and an approved group's public page and meetings (its name, description, and when and where it meets), unless the group's admins turn "Show this group in search engines" off. Every other page tells them not to list it. That includes the library and readings, profiles, notes and highlights, polls, chat, and anything you write. What we let them read about a group never names a member or a host. They can't reach anything behind sign-in, and AI crawlers are turned away from the whole site.</p>

          <H2 id="cookies">Cookies and browser storage</H2>
          <p>
            Every cookie RecoveryBot sets is our own and is needed for something you asked to do. None are used for advertising or to
            follow you around the web, which is why we don't ask you to accept cookies.
          </p>
          <Table head={["Cookie", "What it's for", "How long"]} rows={COOKIES} />
          <p>We also save a few settings in your browser's local storage. They never leave your device.</p>
          <Table head={["Setting", "What it's for"]} rows={STORAGE} />
          <p>
            Your browser also keeps a small script from us, called a service worker, so it can show notifications while RecoveryBot is closed and
            open the right page when you tap one. It doesn't save pages or anything about what you do.
          </p>

          <H2 id="outside-services">Outside services</H2>
          <p>These services handle some data for us, only to do the job listed:</p>
          <ul>
            <li><strong>Hosting:</strong> the site and its database run on a server we rent, managed with CapRover.</li>
            <li><strong>Amazon Web Services (S3):</strong> stores uploaded files such as profile pictures, note pictures, chat pictures and files, and group documents, in the United States.</li>
            <li><strong>Apple iCloud Mail:</strong> sends the site's emails.</li>
            <li>
              <strong>Browser push services:</strong> if you turn on notifications, each one goes through the push service of the company that
              makes your browser (Apple for Safari, iPhone and iPad; Google for Chrome and Android; Mozilla for Firefox; Microsoft for Edge on
              Windows). It's encrypted so only your device can read it: the service sees that RecoveryBot sent your device something and when, not what it says.
            </li>
            <li>
              <strong>Firebase Cloud Messaging (Google):</strong> if you turn on notifications in the iPhone or Android app, each one goes
              through Google's Firebase, which passes it to Apple (for iPhone) or to your Android phone. Unlike browser notifications, Firebase
              and Apple can read what a notification says: its title and the short line under it, the same words the bell shows. We don't send
              anything else, and Firebase Analytics is off.
            </li>
            <li><strong>ipinfo.io:</strong> looks up the shortened IP address of a visit to get the rough location for visit statistics.</li>
            {google && <li><strong>Google sign-in:</strong> if you choose “Continue with Google”, you sign in on Google's own page, so Google sees that you're signing in to RecoveryBot, under Google's privacy policy. Nothing goes to Google if you use your email and password.</li>}
            <li><strong>Sign in with Apple:</strong> if you choose it, you sign in on Apple's own page or sheet, so Apple sees that you're signing in to RecoveryBot, under Apple's privacy policy. Nothing goes to Apple if you use your email and password.</li>
            <li><strong>TestFlight (Apple):</strong> if you ask to try the iPhone app, we give Apple your name and email address so it can send you the TestFlight invite. Testing the app then happens under Apple's privacy policy, and Apple shares crash reports and any feedback you send through TestFlight with us.</li>
            <li><strong>Google Play testing:</strong> if you ask to try the Android app before it's public, we give Google your email address so it can add you to the closed test. Testing then happens under Google's privacy policy, and Google shares crash reports and any feedback you send through Google Play with us.</li>
            {turnstile && <li><strong>Cloudflare Turnstile:</strong> checks that the sign-up, contact and app tester forms are filled in by a person. Cloudflare sees your IP address and browser details when the check runs.</li>}
            <li>
              <strong>Fonts and page code:</strong> some pages load fonts from Google Fonts and code from public content networks
              (jsDelivr, unpkg, cdnjs and Google's hosted libraries). Your browser asks those servers for the files, so they see your IP
              address, as with any website you visit.
            </li>
            <li><strong>Buy Me a Coffee:</strong> older pages show a donate button loaded from Buy Me a Coffee. If you donate, that happens on their site under their privacy policy.</li>
            <li><strong>Facebook and Instagram (Meta):</strong> each morning RecoveryBot posts the day's Daily Reflection to its own Facebook Page, and its Instagram, as a Story. It sends Meta only that day's reading as a video, never anything about you. Seeing or sharing the Story on Facebook or Instagram happens under Meta's privacy policy. The Facebook link in our footer is a plain link: no Facebook code or tracker loads on RecoveryBot.</li>
            <li><strong>AI storyteller:</strong> The Acid Quest can ask an AI service (Google Gemini or OpenRouter) to write story text. It sends only game facts and topic titles, never anything about you.</li>
          </ul>
          <p>Links to other sites, such as Zoom meetings, our Discord or our Facebook Page, follow those sites' own policies once you leave RecoveryBot.</p>

          <H2 id="email">Email</H2>
          <p>
            We email you only when you need it or asked for it: a link to confirm your email address, a password reset, when someone adds
            you to a schedule poll, when an event you RSVP'd to posts an update (each has a link to stop them), and a copy of a court
            attendance verification made for you. If a group gives a chip to an email address that has no account, that address gets one email with a link to claim it. If you host or co-host and turn on reminders in your account settings, we also email you
            before each meeting you're on, unless you choose notifications only. Other group news, like a scheduled business meeting or a host assignment, shows up in
            the notification bell on the site instead, and on your phone or computer if you turned on notifications there. We don't send newsletters or marketing.
          </p>

          <H2 id="what-we-dont-do">What we don't do</H2>
          <ul>
            <li>Sell, rent or trade information about you.</li>
            <li>Show ads, or use advertising or social media tracking pixels.</li>
            <li>Let anyone use your notes, highlights, inventories, gratitude lists or group records to train AI models.</li>
            <li>Share anything with your court, employer or anyone else unless you or your group asks us to, or the law makes us.</li>
          </ul>

          <H2 id="deleting">Keeping and deleting</H2>
          <p>
            We keep your account until you delete it. To delete it, open <a href="/users/edit">your profile</a>, scroll to
            <em> Delete account</em>, and enter your password. That deletes, right away:
          </p>
          <ul>
            <li>your account, profile, picture and settings;</li>
            <li>your highlights, notes, timeline notes and their pictures, and your shares on readings (named or anonymous);</li>
            <li>your 10th step inventories, gratitude lists, chip choices, meetings you joined, and chips given to you;</li>
            <li>your follows, reactions, comments, reposts, notifications (and the devices you get them on), RSVPs, group memberships and schedule polls you made;</li>
            <li>your chat messages and where you'd read up to, notes others wrote on your page, and reports you made or that were made about you.</li>
          </ul>
          <p>
            If you signed in with Apple, we also tell Apple to disconnect RecoveryBot from your Apple ID (we keep the token Apple gives
            us for that, encrypted, until then). If you can't sign in, <a href="/delete-account">here's how to ask us to delete it</a>.
          </p>
          <p>
            Some things belong to a group or to everyone, so they stay without your account attached: group documents and minutes you
            edited, decisions you recorded, events, polls you made, and poll and schedule poll answers. Your name stays where it was typed into a record (for
            example in minutes, or as the host of a meeting). Ask the group's record keepers, or us, if you'd like it taken out. If you've
            added readings to the shared archive, get in touch and we'll delete your account and sort out the readings with you.
          </p>
          <p>
            Visit statistics stay as anonymous totals once the account is gone. Copies in backups and server logs disappear as those
            are replaced. Court verification records are kept so the group can confirm attendance later; ask us if you need one removed.
          </p>

          <H2 id="your-choices">Your choices</H2>
          <ul>
            <li>Change your name, picture, bio, sobriety date and email from <a href="/users/edit">your profile</a>.</li>
            <li>Choose who sees each note and highlight, and set the default for new notes in your settings. Highlights stay private until you share one to your timeline.</li>
            <li>Turn notifications on or off for each device, or remove a device, under <em>Notifications on this device</em> in <a href="/users/edit#notifications">your settings</a>, or block them in your browser.</li>
            <li>Leave a group at any time from the group's page.</li>
            <li>Clear a day's 10th step or gratitude list by emptying it and saving.</li>
            <li>Ask us, through {contact}, for a copy of what we have about you, to correct it, or to delete something. We'll answer whatever country you live in.</li>
          </ul>

          <H2 id="children">Children</H2>
          <p>RecoveryBot is meant for adults. Please don't sign up if you're under 13. If we learn that a child under 13 has an account, we'll delete it.</p>

          <H2 id="changes">Changes and contact</H2>
          <p>
            If we change what we collect or who sees it, we'll update this page and the date at the top, and for big changes we'll put a
            notice on the site. The rules for using the site are in the <a href="/terms">terms of use</a>. Questions or requests go to {contact}.
          </p>
        </article>
      </div>
    </div>
  );
}
