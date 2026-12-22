import StoreKitTest
import XCTest

/// Gerçek uygulama (yayın web paketi) + yerel StoreKit: satın alma, iptal, bekleyen onay, hata, geri yükleme, iade.
final class SatinAlmaTests: XCTestCase {
    private var oturum: SKTestSession!
    private let app = XCUIApplication()
    private let urun = "tosbi_full"

    override func setUpWithError() throws {
        continueAfterFailure = false
        oturum = try SKTestSession(configurationFileNamed: "Tosbi")
        oturum.resetToDefaultState()
        oturum.clearTransactions()
        oturum.disableDialogs = true
    }

    override func tearDown() { oturum.clearTransactions(); oturum.resetToDefaultState() }

    /// Kayıt, UserDefaults'un argüman alanından verilir; uygulamanın yayın kodu değişmez.
    private func ac(_ ek: String = "", kayitli: Bool = true) {
        let kayit = #"{"v":1,"lang":"en","langChosen":true,"arabDigits":false,"who":"deniz","whoChosen":true,"storySeen":true,"stars":{"1-1":3},"plays":{"1-1":1},"coins":20,"visited":[0]\#(ek)}"#
        app.launchArguments = kayitli ? ["-CapacitorStorage.tosbi.kayit", "\"" + kayit.replacingOccurrences(of: "\"", with: "\\\"") + "\""] : []
        app.launch()
    }
    private func yazi(_ s: String) -> XCUIElement { app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] %@", s)).firstMatch }
    private func dugme(_ s: String) -> XCUIElement { app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH[c] %@", s)).firstMatch }
    private func bekle(_ e: XCUIElement, _ n: String, _ sn: TimeInterval = 12) { XCTAssertTrue(e.waitForExistence(timeout: sn), "\(n) görünmedi\n\(app.debugDescription.prefix(6000))") }
    private func bas(_ s: String) { let d = dugme(s); bekle(d, s); d.tap() }
    private func resim(_ ad: String) { let r = XCTAttachment(screenshot: XCUIScreen.main.screenshot()); r.name = ad; r.lifetime = .keepAlways; add(r) }

    private func kapidanGec() {
        let ad = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
        let soru = app.webViews.staticTexts.matching(NSPredicate(format: "label MATCHES %@", "[a-z]+, [a-z]+, [a-z]+")).firstMatch
        bekle(soru, "kapı sorusu")
        for k in soru.label.components(separatedBy: ", ") { bas(String(ad.firstIndex(of: k)! + 1)) }
        bas("Go to the parents")
    }
    private func odemeyeGit() {
        bas("Play"); bas("Parents"); kapidanGec(); bas("See the full version")
        bekle(dugme("Pay $4.99"), "fiyatlı ödeme düğmesi")
    }

    func test1_satinAlmaAcarVeKalir() throws {
        ac(); odemeyeGit(); resim("odeme")
        dugme("Pay $4.99").tap()
        bekle(yazi("The whole shell is open"), "teşekkür ekranı"); resim("acildi")
        XCTAssertEqual(oturum.allTransactions().count, 1)
        app.terminate(); ac() // kayıt "kapalı" dese de hak mağazadan okunur
        bas("Play"); bas("Parents"); kapidanGec()
        bekle(yazi("Weekly report"), "veli paneli")
        XCTAssertFalse(dugme("See the full version").waitForExistence(timeout: 2), "satın alınmışken teklif görünmemeli")
    }

    func test2_iptalSessizceDoner() throws {
        guard #available(iOS 17.0, *) else { throw XCTSkip("iOS 17 gerekir") }
        ac(); odemeyeGit()
        let bekleyen = expectation(description: "iptal hatası kuruldu")
        Task { try await self.oturum.setSimulatedError(.generic(.userCancelled), forAPI: .purchase); bekleyen.fulfill() }
        wait(for: [bekleyen], timeout: 5)
        dugme("Pay $4.99").tap()
        sleep(2)
        bekle(dugme("Pay $4.99"), "ödeme ekranında kalmalı"); resim("iptal")
        XCTAssertFalse(yazi("Payment not completed").exists)
        // Vazgeçilen deneme listede "başarısız" olarak durur; satın alınmış işlem olmamalı.
        XCTAssertEqual(oturum.allTransactions().map(\.state).filter { $0 != .failed }, [], "satın alınmış işlem olmamalı")
    }

    func test3_bekleyenOnaySonradanAcilir() throws {
        oturum.askToBuyEnabled = true
        ac(); odemeyeGit()
        dugme("Pay $4.99").tap()
        bekle(yazi("Waiting for approval"), "bekleme ekranı"); resim("bekliyor")
        let islem = try XCTUnwrap(oturum.allTransactions().first)
        try oturum.approveAskToBuyTransaction(identifier: islem.identifier)
        bekle(yazi("The whole shell is open"), "onaydan sonra kendiliğinden açılmalı", 20); resim("onaylandi")
    }

    func test4_hataAnlatilir() throws {
        guard #available(iOS 17.0, *) else { throw XCTSkip("iOS 17 gerekir") }
        ac(); odemeyeGit()
        let kuruldu = expectation(description: "hata kuruldu")
        Task { try await self.oturum.setSimulatedError(.generic(.networkError(URLError(.notConnectedToInternet))), forAPI: .purchase); kuruldu.fulfill() }
        wait(for: [kuruldu], timeout: 5)
        dugme("Pay $4.99").tap()
        bekle(yazi("Payment not completed"), "hata ekranı"); resim("olmadi")
    }

    func test5_geriYukle() throws {
        ac(); odemeyeGit()
        bas("Restore purchase")
        bekle(yazi("No purchase on this account"), "bulunamadı ekranı", 20); resim("bulunamadi")
        try oturum.buyProduct(productIdentifier: urun)
        bekle(yazi("shell"), "başka cihazdaki alım duyulmalı", 20)
        app.terminate(); ac()
        bas("Play"); bas("Parents"); kapidanGec(); bas("Settings")
        bas("Full version is open")
        bekle(yazi("The whole shell is open"), "geri yükleme sonucu", 20); resim("geri-yuklendi")
    }

    func test6_iadeKilitler() throws {
        ac(); odemeyeGit()
        dugme("Pay $4.99").tap()
        bekle(yazi("The whole shell is open"), "teşekkür ekranı")
        try oturum.refundTransaction(identifier: try XCTUnwrap(oturum.allTransactions().first).identifier)
        sleep(3); app.terminate(); ac()
        bas("Play"); bas("Parents"); kapidanGec()
        bekle(dugme("See the full version"), "iadeden sonra teklif geri gelmeli"); resim("iade")
    }
}
