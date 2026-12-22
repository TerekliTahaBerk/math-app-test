#!/bin/bash
# Arşivler ve TestFlight'a yükler: scripts/testflight.sh  (derleme numarası uygulama.json'dan gelir; anahtar ~/.appstoreconnect içinden okunur, ekrana yazılmaz)
set -euo pipefail; cd "$(dirname "$0")/.."
B=${TOSBI_ARSIV:-build}; mkdir -p "$B"
eval "$(node -e 'import("./scripts/asc.mjs").then(({kimlik})=>{const k=kimlik();console.log(`KID=${k.kid} ISS=${k.iss} YOL="${k.yol}"`)})')"
K=(-allowProvisioningUpdates -authenticationKeyPath "$YOL" -authenticationKeyID "$KID" -authenticationKeyIssuerID "$ISS")
gizle() { sed -e "s/$KID/ANAHTAR/g" -e "s/$ISS/ISSUER/g"; }
npm run ios >/dev/null
IFS='|' read -r PROFIL SERT <<< "$(node scripts/profil.mjs)"
if [ "${1:-}" != yukle ]; then
  rm -rf "$B/Tosbi.xcarchive"
  xcodebuild archive -project ios/App/App.xcodeproj -scheme Tosbi -configuration Release -destination "generic/platform=iOS" -archivePath "$B/Tosbi.xcarchive" "${K[@]}" 2>&1 | gizle > "$B/arsiv.log" || { grep -E "error:|ARCHIVE" "$B/arsiv.log"; exit 1; }
  grep -E "warning:|error:|ARCHIVE" "$B/arsiv.log" | grep -v AppIntents | sort -u
fi
cat > "$B/cikis.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>method</key><string>app-store-connect</string><key>destination</key><string>${HEDEF:-upload}</string><key>teamID</key><string>G2FJ8944LT</string><key>signingStyle</key><string>manual</string><key>signingCertificate</key><string>$SERT</string><key>provisioningProfiles</key><dict><key>com.digiones.tosbi</key><string>$PROFIL</string></dict><key>uploadSymbols</key><true/><key>manageAppVersionAndBuildNumber</key><false/></dict></plist>
P
xcodebuild -exportArchive -archivePath "$B/Tosbi.xcarchive" -exportOptionsPlist "$B/cikis.plist" -exportPath "$B/cikis" "${K[@]}" 2>&1 | gizle | tee "$B/yukle.log" | grep -E "error|EXPORT|Upload|Progress" | tail -12
grep -q 'EXPORT SUCCEEDED' "$B/yukle.log" || exit 1
[ "${HEDEF:-upload}" = upload ] && node scripts/magaza-yukle.mjs derleme
