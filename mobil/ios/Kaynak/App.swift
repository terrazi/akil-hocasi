// Sınav Değerlendirme — iPhone uygulaması.
// Telefon sürümünün sayfaları uygulamanın içindedir (site klasörü); "sinav://" adresiyle uygulamanın içinden sunulur.
// İnternet gerekmez; sınav verisi uygulamanın kendi deposunda (telefonda) kalır.
import UIKit
import WebKit

private let mimeTypes: [String: String] = [
    "html": "text/html; charset=utf-8", "js": "text/javascript", "mjs": "text/javascript", "css": "text/css",
    "json": "application/json", "wasm": "application/wasm", "svg": "image/svg+xml", "png": "image/png",
    "jpg": "image/jpeg", "zip": "application/zip", "whl": "application/zip", "webmanifest": "application/manifest+json",
    "ttf": "font/ttf", "txt": "text/plain; charset=utf-8",
]

/// Uygulamanın içindeki site dosyalarını "sinav://app/..." adresinden sunar.
final class SiteHandler: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.resourceURL!.appendingPathComponent("site").standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let file = root.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(root.path), let data = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: ["Content-Length": "0"])!)
            task.didFinish()
            return
        }
        let type = mimeTypes[file.pathExtension.lowercased()] ?? "application/octet-stream"
        let headers = ["Content-Type": type, "Content-Length": String(data.count), "Cache-Control": "no-cache"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class ViewController: UIViewController, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate {
    private var web: WKWebView!
    private var selfTestTries = 0

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.933, green: 0.945, blue: 0.965, alpha: 1)
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(SiteHandler(), forURLScheme: "sinav")
        config.userContentController.add(self, name: "sdNative")
        config.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: config)
        web.translatesAutoresizingMaskIntoConstraints = false
        web.uiDelegate = self
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = .clear
        web.allowsBackForwardNavigationGestures = false
        view.addSubview(web)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: safe.topAnchor), web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor), web.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
        ])
        web.load(URLRequest(url: URL(string: "sinav://app/index.html")!))
        if UserDefaults.standard.bool(forKey: "sdSelfTest") { scheduleSelfTest() }
    }

    // Sayfadan gelen dosya (Excel, PDF, yedek): geçici klasöre yazılır ve paylaşım penceresi açılır.
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let name = body["name"] as? String,
              let b64 = body["data"] as? String, let data = Data(base64Encoded: b64) else { return }
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("paylas", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let safeName = name.replacingOccurrences(of: "/", with: "-")
        let file = dir.appendingPathComponent(safeName)
        do { try data.write(to: file, options: .atomic) } catch { return }
        let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 80, width: 1, height: 1)
        present(sheet, animated: true)
    }

    // Uygulama dışına giden bağlantılar Safari'de açılır; uygulamanın kendi sayfaları içeride kalır.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = action.request.url, let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https" {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    // İçerik işlemi bellek darlığında kapatılırsa sayfa yeniden yüklenir (veriler kayıtlıdır).
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    // Sayfanın kamera isteği (canlı kamera) için izin penceresi bir kez gösterilir.
    @available(iOS 15.0, *)
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                 type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(.grant)
    }

    // ---- derleme sonrası otomatik sınama (yalnızca "-sdSelfTest YES" ile başlatılınca)
    private func scheduleSelfTest() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in self?.selfTestStep() }
    }

    private func selfTestStep() {
        selfTestTries += 1
        web.evaluateJavaScript("(window.SD_BACKEND && document.querySelector('.home')) ? 'hazir' : (document.body ? document.body.innerText.slice(0, 300) : '')") { [weak self] result, _ in
            guard let self = self else { return }
            let text = (result as? String) ?? ""
            if text == "hazir" { self.selfTestRun(); return }
            if self.selfTestTries > 80 { self.selfTestWrite("FAIL acilmadi: " + text); return }
            self.scheduleSelfTest()
        }
    }

    private func selfTestRun() {
        let js = """
        const B = window.SD_BACKEND;
        const made = await B.api('POST', '/api/exams', { info: { ders_kodu: 'SNM1', ders_adi: 'Sınama' }, n_questions: 20, booklets: 4 });
        const pdf = await B.raw('/api/exams/' + made.id + '/form.pdf?kind=student');
        const head = new Uint8Array(await pdf.blob.slice(0, 4).arrayBuffer());
        await B.flush();
        const list = await B.api('GET', '/api/exams');
        return 'surum=' + B.info.version + ' python=' + B.info.python + ' pdf=' + pdf.blob.size + ' imza=' + Array.from(head).join('.') + ' sinav=' + list.exams.length + ' kitapcik=' + made.booklets;
        """
        if #available(iOS 14.0, *) {
            web.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { [weak self] result in
                switch result {
                case .success(let value): self?.selfTestWrite("OK " + String(describing: value))
                case .failure(let error): self?.selfTestWrite("FAIL " + error.localizedDescription)
                }
            }
        }
    }

    private func selfTestWrite(_ text: String) {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        try? text.write(to: docs.appendingPathComponent("sinama.txt"), atomically: true, encoding: .utf8)
    }
}

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = ViewController()
        window?.makeKeyAndVisible()
        return true
    }
}
