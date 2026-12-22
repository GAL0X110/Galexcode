# Galexcode

An offline C++17 IDE for Android 8+ with a dark yellow theme, interactive console, compiler diagnostics and plain .cpp export.

[Download Galexcode 1.3](https://galexcode-android.aquaticpark512.chatgpt.site/?v=1.3)

<img src="android/yellow.png" width="310" alt="Galexcode editor and console">

## Development

See [web runtime notes](Galexcode/README.md) for browser usage and limitations. Run `npm ci` in Galexcode before building.

For Android, install Java 21, zip, Android SDK Platform 35 and Build Tools 35.0.0. In android/tools, link the platform directory as android-35 and the build tools directory as android-15. Place Eclipse ECJ 3.38.0 there as ecj-3.38.0.jar.

From android, create your own signing keystore release.jks and a private password file named password with the matching store and key password. Run `bash build.sh` to produce Galexcode.apk in the project root. Independently signed builds cannot update the original release in place.

Third-party notices are in Galexcode/licenses.
