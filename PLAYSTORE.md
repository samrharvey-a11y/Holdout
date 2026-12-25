# Getting Holdout onto Google Play

Checked against Google's help pages on 25 December 2026. Google moves buttons around, so a name may differ slightly.

**What it costs:** $25 once. **How long:** at least three weeks, because Google makes new personal accounts run a 14-day test first, then takes about a week to review.

## Already done

- The app, its icon, and a button that makes the signed file for Google Play
- The privacy policy: https://samrharvey-a11y.github.io/Holdout/privacy.html
- The pictures, in the `store` folder
- The words for the store page, and answers for Google's forms, below

## Decide first

1. **The name.** Steam already has a zombie co-op game called "Hold Out", for 1 to 4 players, and there are several small games called Holdout. I found none on Google Play, but look yourself. The words below use "Holdout: Zombie Camp" to set it apart, but that doesn't settle whether you may use the name. If you plan to earn money from it, think about a more unusual name, or get advice.
2. **The app's id.** It's `game.holdout.camp`. Players hardly see it, but it can never change after the first upload.
3. **What people will see about you.** Google shows a personal developer's legal name, country and an email address. If you ever sell anything in the app, it shows your full address too. Make a new email address just for this.

## Step 1. Try it on a real phone (do this first)

1. Open https://github.com/samrharvey-a11y/Holdout/actions while signed in, choose **Android app**, then the newest run with a green tick.
2. Under **Artifacts**, download `holdout-test`. Unzip it, open the file on an Android phone and allow the install.
3. Play for half an hour. Close it and open it again a few times. Play with your brother: one of you on the app and one on the website.
4. Check that buttons aren't hidden by the camera hole or the bar at the bottom, that the back button behaves, and that the phone doesn't get hot.

Fix anything wrong before going on. The app closed itself once on a pretend phone and I never found out why.

## Step 2. Make your developer account

1. Go to https://play.google.com/console/signup. You must be 18 or over.
2. Choose a **personal** account ("Yourself"). An organisation account needs a business number and a website.
3. Pay the $25. Prepaid cards aren't accepted.
4. Prove who you are with ID. Your name must match your payment details exactly. They don't refund the fee if this fails.
5. Google also asks you to sign in to the **Play Console app** on an Android phone, to show you have one.

This can take a few days, so start early.

## Step 3. Give GitHub the signing key

The key proves an update came from you. It's in the file `holdout-signing-key.txt`, which Claude gave you in the chat. It is not in this repo and must never be, because the repo is public.

1. Save that file somewhere private that you won't lose, such as a password manager.
2. Open https://github.com/samrharvey-a11y/Holdout/settings/secrets/actions and press **New repository secret**.
3. Add the two secrets in the file, with those exact names: `ANDROID_KEY_PASSWORD` and `ANDROID_KEY`.

If you lose it, Google can swap this key for a new one. That takes a couple of days.

## Step 4. Make the file for Google

1. Open https://github.com/samrharvey-a11y/Holdout/actions, choose **Google Play file**, then **Run workflow**.
2. After about five minutes, open the run and download `holdout-play`. Unzip it to get `holdout-play.aab`.

Do this again for every update. Each run gets a higher version number by itself.

## Step 5. Create the app

In Play Console press **Create app**.

| Question | Answer |
|---|---|
| App name | Holdout: Zombie Camp |
| Language | English (United Kingdom) |
| App or game | Game |
| Free or paid | Free. A free app can never be changed to paid, but it can sell things inside later |

## Step 6. Fill in the forms

The dashboard lists these under **Set up your app**. The answers are true for the game as it is now. You're the one signing them, so read each question, and change these if the game changes.

| Form | Answer |
|---|---|
| Privacy policy | https://samrharvey-a11y.github.io/Holdout/privacy.html |
| App access | Everything is available without signing in |
| Ads | No ads |
| Target age | 13 to 15, 16 to 17, and 18 and over. Don't tick any younger group, as that brings in extra rules for children's apps |
| Appeals to children | It has cute, blocky characters, so if asked whether it could appeal to children without meaning to, say yes |
| News, government, finance, health | No to all |
| Advertising ID | No |
| Category | Game, Strategy |
| Contact email | Your new email address |

**Content rating.** Choose the game category, then:

| Question | Answer |
|---|---|
| Violence | Yes. Cartoon, blocky characters fight zombies and, sometimes, human raiders. No blood or gore |
| People can die | Yes, survivors can die, and there are graves and hard choices |
| Scary content | Mild. Zombies, and attacks at night |
| Sex, nudity, bad language, drugs, alcohol, gambling | No |
| Players can interact | Yes. Up to four people play together with a room code. There's no chat, but they see each other's chosen names |
| Shares a player's location | No |
| Buying things | No |

If a question describes something in the campaign better than this table does, trust what's in the game.

**Data safety.** Answer **No** to "Does your app collect or share any of the required user data types?" My reasoning, so you can judge it:

- Camps and settings stay on the phone.
- Names and moves go straight to the other players, encrypted. Google says you needn't declare data only the sender and receiver can read.
- The connection service sees a random room code and, like every internet service, the phone's internet address. The game doesn't keep it or use it to identify anyone. Google's pages don't say exactly what to do about this, so this part is a judgement. The privacy policy says it openly.

This changes the day you add ads.

## Step 7. The store page

**Grow users > Store presence > Main store listing.**

Short description (80 characters at most):

> Build a camp, feed your people and hold the wall against zombies, with friends.

Full description:

> The light is going, the fire is lit, and something is moving in the trees.
>
> Holdout is a zombie survival game about looking after a small camp. By day you gather wood and stone, plant crops, build and choose who does what. By night you hold the wall.
>
> BUILD YOUR CAMP
> Walls, bow stands, farms, a kitchen, a clinic and more. Research new ideas and find out what the woods are hiding.
>
> LOOK AFTER YOUR PEOPLE
> Everyone has a name, a job and a way of doing things. They make friends, get hurt and need feeding. Some choices will be hard.
>
> PLAY YOUR WAY
> • Camp: build, defend and last as long as you can
> • Campaign: a story in eight chapters that remembers what you chose
> • Rival camps: trade with the camp next door, or fall out with them
> • Migration: keep everyone moving
> • Play as the horde: be the one outside the wall
> • Daily challenge: something new each day
>
> BETTER TOGETHER
> Up to four people can share a camp. Give your friends the room code and hold the wall together. Playing with friends needs the internet. Playing alone doesn't.
>
> No ads. No accounts. Your camps stay on your phone, and you can back them up.

Pictures, from the `store` folder:

| Google asks for | Use |
|---|---|
| App icon | `icon.png` |
| Feature graphic | `banner.png` |
| Phone screenshots | `phone-1` to `phone-6`. Put `phone-3-night` first |
| 7-inch and 10-inch tablet screenshots | `tablet-1` to `tablet-5` |

## Step 8. The 14-day test

New personal accounts must have **at least 12 people signed up to a closed test for 14 days in a row** before Google lets the game go public. Ask 15 to 20, because if someone leaves and comes back, their 14 days start again.

1. **Test and release > Testing > Closed testing**, then create a release and upload `holdout-play.aab`. Say yes to Play App Signing.
2. Add your testers' Google account emails as a list, and choose the countries they're in.
3. Send it for review. When it's approved, copy the link for joining the test and send it with this:

> I've made a zombie survival game called Holdout, and Google needs 12 people to test it for two weeks before I can release it. Could you help? You need an Android phone.
> 1. Open this link and press "Become a tester": [LINK]
> 2. Install it from the link on that page.
> 3. Please keep it installed for 14 days, and play a few minutes on most days.
> Tell me anything that's broken, confusing or boring. Thank you!

4. Keep a note of what people say and what you change. Google asks. Put out at least one update during the test.
5. Google does turn people down when testers sign up but don't play. Avoid paid "tester swap" groups for the same reason.

## Step 9. Ask to go public

After 14 days, the dashboard shows **Apply for production**. It asks how you found testers, what they said and what you changed, so use your notes. Google says it usually answers within seven days.

Then: **Production > Create new release**, choose the same file, pick your countries and send it for review.

## After it's out

- **Updates:** step 4, then upload the new file. Friends need the same version to play together, so tell people to update. The website changes at once but the app takes time, so for a while app and web players may not be able to join each other.
- **Once a year:** Google raises the Android version apps must aim for. It's fine now, and the next change is August 2027.
- **Before many people play:** the free service that connects players is shared and can be busy or down. Your own small server would be steadier.
- **Before ads or selling anything:** your address becomes public, the privacy policy and Data safety answers must change, and ads need a consent screen in the UK. Do that as its own piece of work.

## Where this came from

- [Testing rules for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Signing up, the fee and ID](https://support.google.com/googleplay/android-developer/answer/6112435)
- [What's shown about you](https://support.google.com/googleplay/android-developer/answer/13634081)
- [Pictures](https://support.google.com/googleplay/android-developer/answer/9866151)
- [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Content rating](https://support.google.com/googleplay/android-developer/answer/9859655)
- [Signing keys](https://support.google.com/googleplay/android-developer/answer/9842756)
- [Which Android version to aim for](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Hold Out on Steam](https://steamcommunity.com/app/884340)
