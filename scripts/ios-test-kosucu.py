"""iOS 26 simülatöründe yerel StoreKit oturumu, test çalıştırıcısının içinde get-task-allow yetkisi arar; Xcode'un hazır
çalıştırıcısında bu bölüm yok. Çalıştırıcının __TEXT parçasına __entitlements bölümünü ekler ve yeniden imzalar. Yalnız testte."""
import plistlib, struct, subprocess, sys
app = sys.argv[1]; ad = plistlib.load(open(app + '/Info.plist', 'rb')); exe = f"{app}/{ad['CFBundleExecutable']}"
if 'arm64' in subprocess.run(['lipo', '-archs', exe], capture_output=True, text=True).stdout.split() and b'\xca\xfe\xba' == open(exe, 'rb').read(3): subprocess.run(['lipo', '-thin', 'arm64', exe, '-output', exe], check=True)
b = bytearray(open(exe, 'rb').read()); hak = plistlib.dumps({'application-identifier': 'G2FJ8944LT.' + ad['CFBundleIdentifier'], 'get-task-allow': True})
n, boy = struct.unpack_from('<II', b, 16); p = 32
if b'__entitlements' in b[:32 + boy]: sys.exit('zaten var')
for _ in range(n):
    c, k = struct.unpack_from('<II', b, p)
    if c == 0x19 and b[p + 8:p + 24].rstrip(b'\0') == b'__TEXT':
        va, = struct.unpack_from('<Q', b, p + 24); ns, = struct.unpack_from('<I', b, p + 64)
        bol = [struct.unpack_from('<QQI', b, p + 72 + 80 * i + 32) for i in range(ns)]; ilk = min(o for _, _, o in bol if o); fo, fs = struct.unpack_from('<QQ', b, p + 40)
        yer = (max(o + z for _, z, o in bol) + 15) & ~15
        assert 32 + boy + 80 <= ilk and yer + len(hak) <= fo + fs and not any(b[yer:yer + len(hak)]), f'yer yok: başlıkta {ilk - 32 - boy}, sonda {fo + fs - yer} bayt'
        bolum = b'__entitlements'.ljust(16, b'\0') + b'__TEXT'.ljust(16, b'\0') + struct.pack('<QQIIIIIIII', va + yer - fo, len(hak), yer, 0, 0, 0, 0, 0, 0, 0)
        son = 32 + boy; kuyruk = b[p + k:son]; b[p + k:p + k + 80] = bolum; b[p + k + 80:son + 80] = kuyruk; b[yer:yer + len(hak)] = hak
        struct.pack_into('<I', b, p + 4, k + 80); struct.pack_into('<I', b, p + 64, ns + 1); struct.pack_into('<I', b, 20, boy + 80); break
    p += k
open(exe, 'wb').write(b); subprocess.run(['codesign', '-f', '-s', '-', app], check=True); print('hazır')
