# Changelog

Format: [Keep a Changelog](https://keepachangelog.com), newest first.

## 2026-12-27 – feat: a card is needed for the free months

### Changed

- The page no longer says that the 3 free months need no card.

## 2026-12-27 – fix: free subscriptions no longer end by themselves

### Changed

- The page says that the normal price comes after the 3 free months. The account shows the next payment as of any other subscription.

## 2026-12-27 – feat: new subscriptions are free for 3 months, buying coins is off

### Changed

- The price list and the questions say that a subscription is free for 3 months, without a card. The account shows when it ends instead of
  the next payment. Deploy subtitles-translate-api first.
- The button for buying coins is gray, with a note that it is disabled.

### Added

- When the subscription is about to end, the account shows it and has a button to subscribe again. Deploy subtitles-translate-api first.

## 2026-12-26 – feat: reason of a canceled subscription, questions and answers for ChatGPT

### Added

- Canceling a subscription asks for the reason. It is optional. Deploy subtitles-translate-api first.
- "What is TranslateSubtitles?" on the page, and the questions with answers also as data (schema.org) for ChatGPT and other search
  engines.

## 2026-12-26 – fix: stay signed in after reloading the page, translations are public

### Changed

- Translations are public without asking. The page and the privacy policy say so.

### Fixed

- Reloading the page does not sign the user out any more.

## 2026-12-26 – feat: content for search engines and a page that fits a phone

### Added

- A part of the page for people and search engines: how to translate subtitles, formats, price, privacy and all the languages by
  name. Search engines also get a description of the application (schema.org).

### Changed

- The title says "AI Subtitle Translator", what people look for.

### Fixed

- The page fits the screen of a phone. The lists of subtitles were wider than it.

## 2026-12-26 – feat: more subtitle formats and progress

### Added

- More formats besides SRT: VTT, ASS, SSA, SUB, SBV and TXT (MicroDVD, MPL2, TMPlayer), files up to 1 MB.
- The progress of a translation in percent.
- A question whether to show the translation on the public lists. Without agreeing it stays private.

### Changed

- The language is chosen from a list of names, starting with the language of the browser, instead of typing a two-letter code.
- The privacy policy says that uploaded files are stored, when they are public and that their text is sent to Google and OpenAI.

## 2026-12-26 – fix: title and description for search engines

### Changed

- The title and description for search engines say what the page does: it translates SRT subtitles online into about 40 languages.

### Fixed

- Links shared on social media have a title and a description.
- The privacy policy leads back to the home page's right address.
