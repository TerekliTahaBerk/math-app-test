import Capacitor
import UIKit

/// Capacitor penceresi: uygulama içi mağaza eklentisini kaydeder, çocuğun yanlışlıkla çıkmasını zorlaştırır.
class OyunViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(MagazaPlugin())
        webView?.allowsLinkPreview = false
        webView?.scrollView.bounces = false
        #if DEBUG
        // Simülatör denetimi: TOSBI_JS ortam değişkenindeki kod sayfa açılınca bir kez çalışır. Yayın derlemesinde yoktur.
        if let js = ProcessInfo.processInfo.environment["TOSBI_JS"], !js.isEmpty {
            webView?.configuration.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif
    }

    override var prefersStatusBarHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }
}
