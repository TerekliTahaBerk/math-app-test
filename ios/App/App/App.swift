import Capacitor
import SwiftUI

@main
struct TosbiApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            CapacitorView()
                .ignoresSafeArea()
                .statusBarHidden()
                .defersSystemGestures(on: .bottom)
        }
    }
}
