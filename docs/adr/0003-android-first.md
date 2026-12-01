# Android first; iOS kept buildable but not device-tested

The only test hardware is a Samsung S23+ and a Windows laptop: there is no Mac and no iPhone. So all device testing, speed measurement and releases happen on Android first. iOS stays in the codebase, and an EAS iOS simulator build in CI proves it still compiles, which needs no Apple account. iOS device testing, its parity check and TestFlight become a later phase once an iPhone and a paid Apple Developer account exist.

## Consequences

The S23+ is a high-end phone, so frame rate on slower Android phones is unmeasured until one is borrowed.
