# IronGate Moto

Offroad app for motorcyclists, Android and iPhone: camera with loop recording, compass, inclinometer with a motorcycle, track with backtrack, marked obstacles, offline topographic map and track summary. Expo 58, React Native, [VisionCamera 5](https://github.com/mrousavy/react-native-vision-camera). English and Romanian.

The name and the app id (`com.dashcam.moto`) are provisional.

This is a copy of IronGate Drive (`therevelator/dashcam`, commit `fb79fdb`) with only its Offroad mode. What was removed and what is different: [docs/moto.md](docs/moto.md).

## Build

```bash
npm ci
npx expo run:android   # or run:ios
```

Every push to `main` builds the APK and the unsigned IPA and publishes them in a `build-N` release (visible only to people with access to this repository). The Android emulator run is manual: Actions → *Emulator Android*.

## License

Copyright © 2026 IronGate Software LTD. All rights reserved.

This is proprietary software, not open source. You may not copy, modify, redistribute or create derivative works from any part of it without written permission from IronGate Software LTD. See [LICENSE](LICENSE).

---

**Pe scurt:** aplicație de offroad pentru motocicliști (Android și iPhone), făcută din IronGate Drive, doar cu modul Offroad. „Traseu” pornește traseul și filmarea, „Încheie” le oprește și arată rezumatul. Netestată încă pe telefon.
