import Capacitor
import SwiftUI

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController { OyunViewController() }
    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
