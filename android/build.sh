set -eu
T=tools/android-15
J=tools/android-35/android.jar
mkdir -p classes dex assets/web
(cd ../Galexcode && npm run build)
cp -r ../Galexcode/public/. assets/web/
cat local-assets.js ../Galexcode/public/worker.js > assets/web/worker.js
cp -r ../Galexcode/licenses assets/
java -jar tools/ecj-3.38.0.jar -8 -classpath $J -d classes MainActivity.java
$T/d8 --lib $J --min-api 26 --output dex classes/app/galexcode/mobile/*.class
$T/aapt2 compile --dir res -o resources.zip
$T/aapt2 link -o unsigned.apk -I $J --manifest AndroidManifest.xml -A assets -0 gz resources.zip
zip -qj unsigned.apk dex/classes.dex
$T/zipalign -f 4 unsigned.apk aligned.apk
$T/apksigner sign --ks release.jks --ks-pass file:password --out ../Galexcode.apk aligned.apk
$T/apksigner verify --verbose ../Galexcode.apk
$T/aapt dump badging ../Galexcode.apk | head
