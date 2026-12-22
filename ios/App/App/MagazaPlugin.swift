import Capacitor
import StoreKit
import UIKit

/// Tek seferlik "tam sürüm" satın alımı. StoreKit 2 dışında hiçbir hizmete bağlanmaz.
@objc(MagazaPlugin)
public class MagazaPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MagazaPlugin"
    public let jsName = "Magaza"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "urun", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "satinAl", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "geriYukle", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "durum", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ac", returnType: CAPPluginReturnPromise)
    ]

    private let kimlik = Bundle.main.object(forInfoDictionaryKey: "TosbiUrun") as? String ?? "tosbi_full"
    private let site = Bundle.main.object(forInfoDictionaryKey: "TosbiSite") as? String ?? ""
    private var dinleyici: Task<Void, Never>?

    override public func load() {
        // Sonradan gelen aile onayı, başka cihazdan alım ve iade buradan duyulur.
        dinleyici = Task { [weak self] in
            for await sonuc in Transaction.updates {
                guard let self else { return }
                guard case .verified(let islem) = sonuc else { continue }
                await islem.finish()
                guard islem.productID == self.kimlik else { continue }
                let acik = await self.acikMi()
                self.notifyListeners("degisti", data: ["acik": acik], retainUntilConsumed: true)
            }
        }
    }

    deinit { dinleyici?.cancel() }

    private func acikMi() async -> Bool {
        for await sonuc in Transaction.currentEntitlements {
            if case .verified(let islem) = sonuc, islem.productID == kimlik, islem.revocationDate == nil { return true }
        }
        return false
    }

    private func urunuBul() async throws -> Product {
        guard let urun = try await Product.products(for: [kimlik]).first else { throw StoreKitError.notAvailableInStorefront }
        return urun
    }

    @objc func urun(_ call: CAPPluginCall) {
        Task {
            do { call.resolve(["fiyat": try await urunuBul().displayPrice]) } catch { call.reject("ürün okunamadı") }
        }
    }

    @objc func durum(_ call: CAPPluginCall) {
        Task { call.resolve(["acik": await acikMi()]) }
    }

    @objc func satinAl(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                let urun = try await urunuBul()
                let sonuc: Product.PurchaseResult
                if #available(iOS 17.0, *), let sahne = bridge?.viewController?.view.window?.windowScene {
                    sonuc = try await urun.purchase(confirmIn: sahne)
                } else {
                    sonuc = try await urun.purchase()
                }
                switch sonuc {
                case .success(.verified(let islem)):
                    await islem.finish()
                    call.resolve(["durum": "tamam"])
                case .success(.unverified): call.resolve(["durum": "olmadi"])
                case .pending: call.resolve(["durum": "bekliyor"])
                case .userCancelled: call.resolve(["durum": "iptal"])
                @unknown default: call.resolve(["durum": "olmadi"])
                }
            } catch StoreKitError.userCancelled {
                call.resolve(["durum": "iptal"])
            } catch {
                call.resolve(["durum": "olmadi"])
            }
        }
    }

    @objc func geriYukle(_ call: CAPPluginCall) {
        Task {
            if await acikMi() { call.resolve(["acik": true]); return }
            do {
                try await AppStore.sync()
                call.resolve(["acik": await acikMi()])
            } catch StoreKitError.userCancelled {
                call.resolve(["acik": false, "iptal": true])
            } catch {
                call.reject("mağazaya ulaşılamadı")
            }
        }
    }

    /// Veli kapısının arkasındaki bağlantılar: yalnız uygulamanın kendi sitesi.
    @objc func ac(_ call: CAPPluginCall) {
        guard let metin = call.getString("url"), let url = URL(string: metin), url.scheme == "https", !site.isEmpty, url.host == site else {
            call.reject("bağlantı açılamaz")
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url) { oldu in oldu ? call.resolve() : call.reject("bağlantı açılamadı") }
        }
    }
}
