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

    /// iPad'de serbest boyutlu pencere, düğmelerin 56 puntonun altına ineceği kadar küçülmez.
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        view.window?.windowScene?.sizeRestrictions?.minimumSize = CGSize(width: 320, height: 667)
    }

    override var prefersStatusBarHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }
}
