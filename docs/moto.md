# What this app is, compared with IronGate Drive

🧪 Not tried yet on a phone or on a motorcycle.

## Different

- The app opens on the Offroad screen and stays there. *Menu* leads to settings, tracks and clips.
- Nothing starts by itself. *Track* starts the track and, with the phone in the mount, the recording. *Finish* stops both, shows the summary and leaves the screen ready for another track.
- Back closes the app when no track is open.
- The red tilt screen is off by default and the default side angle is 45° instead of 30°: a motorcycle leans that much in an ordinary bend.
- Motorcycle drawings in the inclinometer (`src/components/offroad/MotoArt.tsx`), and motorcycle instead of car in texts. The texts in the code are still the ones from IronGate Drive; `src/i18n/moto.ts` changes them when they are shown.

## Removed

Dashboard, trips, driver score, potholes, signs, speed limits, driving alerts, Parking, Supervision and automatic start: their screens and settings pages, and the tools that train models and build maps.

## Still in the code, not reachable

`CameraScreen.tsx` is the recording engine and was kept whole, with its driving and Parking branches, because recording, GPS and background work run through it. The camera themes (`src/components/hud`) stay for the same reason. They can be taken out step by step, with a phone at hand.

## Comes from the dashcam repository

The offline map, its terrain and the plate blur model are downloaded from the public releases of `therevelator/dashcam`, which rebuilds the map monthly. Releases of a private repository cannot be downloaded by the app, so do not move them here while this one is private.

## Not known yet

- How well lean is measured in long bends and with handlebar vibration: the calculation was made for cars.
- Whether handlebar vibration triggers false impacts. The impact level is in *Menu → Modes*.
