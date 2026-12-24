import AppKit
import WebKit

@MainActor
final class Journey: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    private var window: NSWindow!
    private var view: WKWebView!
    private var document: URL!
    private let smoke = CommandLine.arguments.contains("--smoke-test")
    private var tries = 0
    private var savedCampaign: String?
    private var restoring = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let url = Bundle.main.url(forResource: "Sugar-Journey", withExtension: "html") else {
            return fail("Missing game file.")
        }
        document = url
        let menu = NSMenu()
        let appMenu = NSMenu()
        let item = menu.addItem(withTitle: "Sugar Journey", action: nil, keyEquivalent: "")
        item.submenu = appMenu
        appMenu.addItem(withTitle: "Hide Sugar Journey", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(withTitle: "Quit Sugar Journey", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let edit = NSMenu(title: "Edit")
        menu.addItem(withTitle: "Edit", action: nil, keyEquivalent: "").submenu = edit
        for (name, key) in [("Cut", "x"), ("Copy", "c"), ("Paste", "v"), ("Select All", "a")] {
            edit.addItem(withTitle: name, action: NSSelectorFromString(name == "Select All" ? "selectAll:" : name.lowercased() + ":"), keyEquivalent: key)
        }
        let viewMenu = NSMenu(title: "Window")
        menu.addItem(withTitle: "Window", action: nil, keyEquivalent: "").submenu = viewMenu
        viewMenu.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        viewMenu.addItem(withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        NSApp.mainMenu = menu
        let frame = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1200, height: 800)
        let width = min(1152, frame.width * 0.94, (frame.height - 132) * 16 / 9)
        let bounds = NSRect(x: 0, y: 0, width: width, height: width * 9 / 16 + 75)
        let config = WKWebViewConfiguration()
        if smoke {
            config.websiteDataStore = .nonPersistent()
            if let profile = ProcessInfo.processInfo.environment["SUGAR_QA_PROFILE"] {
                guard #available(macOS 14.0, *), let id = UUID(uuidString: profile),
                      id.uuidString.hasPrefix("53465141-") else { return fail("Invalid QA profile.") }
                if CommandLine.arguments.contains("--cleanup") {
                    WKWebsiteDataStore.remove(forIdentifier: id) { error in
                        if let error { return self.fail(error.localizedDescription) }
                        print("WebKit: QA profile removed.")
                        NSApp.terminate(nil)
                    }
                    return
                }
                restoring = CommandLine.arguments.contains("--restore")
                config.websiteDataStore = WKWebsiteDataStore(forIdentifier: id)
            }
        }
        view = WKWebView(frame: bounds, configuration: config)
        view.navigationDelegate = self
        view.underPageBackgroundColor = .black
        window = NSWindow(contentRect: bounds, styleMask: [.titled, .closable, .resizable, .miniaturizable],
                          backing: .buffered, defer: false)
        window.title = "Sugar Fighting: Sugar Journey"
        window.contentMinSize = NSSize(width: 800, height: 525)
        window.contentView = view
        window.center()
        window.isReleasedWhenClosed = false
        if !smoke {
            window.makeKeyAndOrderFront(nil)
            window.makeFirstResponder(view)
            NSApp.activate(ignoringOtherApps: true)
        }
        view.loadFileURL(url, allowingReadAccessTo: url)
        if smoke {
            DispatchQueue.main.asyncAfter(deadline: .now() + 60) { self.fail("WebKit check timed out.") }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url == document ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) { fail(error.localizedDescription) }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!,
                 withError error: Error) { fail(error.localizedDescription) }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if smoke { check() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        fail("The WebKit game process stopped unexpectedly.")
    }

    private func check() {
        // The hidden preview uses an isolated store and never touches a player's run.
        let script = """
        (() => {
          if (!document.getElementById('startup')?.hidden) return 'game assets failed to load'
          if (document.getElementById('room')?.disabled !== false) return 'loading'
          if (\(savedCampaign != nil || restoring ? "true" : "false")) {
            if (!completed || highest !== 10) return 'progress not restored'
            if (!muted || localStorage.getItem('preview') !== 'ok') return 'preferences not restored'
            get('start').click()
            draw()
            if (state !== 'recap') return 'recap failed'
            return JSON.stringify(snapshot())
          }
          if (highest !== 1 || completed || localStorage.length) return 'expected a clean QA profile'
          localStorage.setItem('preview', 'ok')
          if (localStorage.getItem('preview') !== 'ok') return 'storage failed'
          get('sound').click()
          get('start').click()
          // Hidden windows may not schedule animation frames. Finish the wipe
          // explicitly after checking that the real button requested it.
          if (state === 'enter') status('play')
          if (state !== 'play' || stage !== 1) return 'start failed'
          const before = s.x
          window.dispatchEvent(new KeyboardEvent('keydown', {code:'ArrowRight'}))
          window.dispatchEvent(new KeyboardEvent('keydown', {code:'Space'}))
          advance(1/60)
          draw()
          const pixels = new Uint32Array(g.getImageData(0,0,800,450).data.buffer)
          if (new Set(pixels).size < 100 || poses.length !== 11) return 'render failed'
          if (s.x <= before || !s.shots.length) return 'controls failed'
          draft()
          if (!get('draft').open || get('choices').children.length !== 3) return 'draft failed'
          get('choices').firstElementChild.click()
          if (!s.picked || state !== 'play') return 'choice failed'
          status('lost')
          get('start').click()
          if (state !== 'play' || s.life !== 3 || s.t !== 0) return 'retry failed'
          status('ready')
          const runs = (\(campaignReplay))(true)
          if (runs.length !== 10 || runs.some(r => r[1] !== 'won')) return 'campaign failed: ' + JSON.stringify(runs)
          sceneTime = 4
          draw()
          if (!completed || stage !== finalStage || !get('encounter').textContent.includes(campaign.ending.line))
            return 'ending failed'
          const save = snapshot()
          if (!get('saveWarning').hidden || save.entries[9].length !== 9 || !save.records.every(score => score > 0)) return 'incomplete campaign'
          return JSON.stringify(save)
        })()
        """
        view.evaluateJavaScript(script) { value, error in
            if let error = error {
                let details = (error as NSError).userInfo
                let message = details["WKJavaScriptExceptionMessage"] as? String
                return self.fail(message ?? error.localizedDescription)
            }
            let result = value as? String ?? "Unexpected game state"
            if result == "loading", self.tries < 75 {
                self.tries += 1
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { self.check() }
            } else if self.restoring && result.hasPrefix("{") {
                print("Restored: " + result)
                NSApp.terminate(nil)
            } else if let expected = self.savedCampaign, result == expected {
                print("Saved: " + result)
                print("WebKit: rendering, controls, retry, ten stages, ending, reload and recap passed.")
                NSApp.terminate(nil)
            } else if self.savedCampaign == nil, result.hasPrefix("{") {
                self.savedCampaign = result
                self.tries = 0
                self.view.reload()
            } else if result.hasPrefix("{") {
                self.fail("Campaign save changed on reload.")
            } else {
                self.fail(result)
            }
        }
    }

    private func fail(_ message: String) {
        if smoke {
            FileHandle.standardError.write(Data((message + "\n").utf8))
            exit(1)
        }
        let alert = NSAlert()
        alert.messageText = "Sugar Journey could not open."
        alert.informativeText = message
        alert.runModal()
        NSApp.terminate(nil)
    }
}

@main
struct Launcher {
    @MainActor static func main() {
        let app = NSApplication.shared
        let delegate = Journey()
        app.delegate = delegate
        app.setActivationPolicy(CommandLine.arguments.contains("--smoke-test") ? .accessory : .regular)
        withExtendedLifetime(delegate) { app.run() }
    }
}
