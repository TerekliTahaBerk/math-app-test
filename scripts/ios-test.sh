#!/bin/bash
# Simülatörde satın alma testleri: scripts/ios-test.sh <simülatör kimliği> <test adı...>
# Önce: xcodebuild build-for-testing ... -derivedDataPath $DD  ve  python3 scripts/ios-test-kosucu.py <TosbiUITests-Runner.app>
S=$1; shift; DD=${DD:-build/dd}; R=cikti/ios-$1.xcresult; rm -rf "$R"
P=$DD/Build/Products/Debug-iphonesimulator; xcrun simctl install "$S" "$P/Tosbi.app"; sleep 3 # mağaza hizmeti uygulamayı önceden kurulu görmek ister
A=(); for t in "$@"; do A+=("-only-testing:TosbiUITests/SatinAlmaTests/$t"); done
xcodebuild test-without-building -project ios/App/App.xcodeproj -scheme Tosbi -destination "id=$S" -derivedDataPath "$DD" -resultBundlePath "$R" "${A[@]}" 2>&1 | grep -E "Test Case.*(passed|failed)|error:|Executed|TEST " | cut -c1-400
