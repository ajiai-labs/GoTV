#!/bin/sh
# Prepares the Android project of the GoTV app (06.12.2026) - run in CI
# before "tauri android build", from desktop/tauri:
#   0. writes gotv-desktop/package.json (gradle runs "npm run tauri"),
#   1. generates gen/android with the pinned Tauri CLI (not kept in git: the
#      template comes from the CLI version, the changes below from here),
#   2. lets the WebView talk plain http ONLY to the app's own server on
#      127.0.0.1 (Android blocks cleartext traffic otherwise; KGS itself is
#      reached by that server over https),
#   3. makes the app icons (Android sizes too) from desktop/icons/gotv.svg.
set -eu
CLI="npx --yes @tauri-apps/cli@${TAURI_CLI_VERSION:?}"
cd gotv-desktop
# Gradle calls the CLI back as "npm run tauri ..." from here: a minimal
# package.json pointing at the pinned CLI (made here, not kept in git).
cat > package.json <<JSON
{ "private": true, "scripts": { "tauri": "npx --yes @tauri-apps/cli@$TAURI_CLI_VERSION" } }
JSON
[ -d gen/android ] || $CLI android init --ci
$CLI icon ../../icons/gotv.svg

APP=gen/android/app/src/main
mkdir -p "$APP/res/xml"
cat > "$APP/res/xml/network_security_config.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<!-- GoTV: plain http only to its own local server (gotv-server). -->
<network-security-config>
    <base-config cleartextTrafficPermitted="false" />
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="false">127.0.0.1</domain>
        <domain includeSubdomains="false">localhost</domain>
    </domain-config>
</network-security-config>
XML
MANIFEST="$APP/AndroidManifest.xml"
if ! grep -q networkSecurityConfig "$MANIFEST"; then
    sed -i 's|<application|<application android:networkSecurityConfig="@xml/network_security_config"|' "$MANIFEST"
fi
grep -q 'android:networkSecurityConfig="@xml/network_security_config"' "$MANIFEST"
grep -q 'android.permission.INTERNET' "$MANIFEST"
echo "Android project ready."
