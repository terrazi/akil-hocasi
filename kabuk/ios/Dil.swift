// Gürcüce ve İngilizce dil programı: iPhone / iPad kabuğu. Sayfa, resimler ve sesler uygulamanın içindeki "program" klasöründen verilir; internete çıkılmaz.
import AVFoundation
import UIKit
import UniformTypeIdentifiers
import WebKit

/// ses.pak + ses.dzn okuyucu: karma sırasında ikili arama. Dizin bellekte, ses gerektiğinde dosyadan okunur.
final class Pak {
    private let d: [UInt8]
    private let n: Int
    private let f: FileHandle
    private let kilit = NSLock()
    private static let ad = ["": 0, "bella": 1, "michael": 2, "emma": 3, "tr": 4]

    init?(_ klasor: URL) {
        guard let x = try? Data(contentsOf: klasor.appendingPathComponent("ses.dzn")), x.count >= 12, x[0] == 0x44, x[4] == 0x31,
              let h = try? FileHandle(forReadingFrom: klasor.appendingPathComponent("ses.pak")) else { return nil }
        d = [UInt8](x)
        n = Int(d[8]) << 24 | Int(d[9]) << 16 | Int(d[10]) << 8 | Int(d[11])
        f = h
        // kopyalama yarım kaldıysa paket yok sayılır: son kaydın bitişi dosya boyuna eşit olmalı
        guard n > 0, d.count >= 12 + n * 24 else { return nil }
        let o = 12 + (n - 1) * 24
        let u = UInt64(d[o + 17]) << 16 | UInt64(d[o + 18]) << 8 | UInt64(d[o + 19])
        let y = UInt64(d[o + 20]) << 24 | UInt64(d[o + 21]) << 16 | UInt64(d[o + 22]) << 8 | UInt64(d[o + 23])
        guard let b = try? h.seekToEnd(), b == y + u else { return nil }
    }

    /// yol: "ses/ab/(32 hane).mp3" ya da "ses/emma/ab/(32 hane).mp3"; pakette yoksa nil
    func al(_ yol: String) -> Data? {
        let p = yol.split(separator: "/", omittingEmptySubsequences: false).map(String.init)
        guard p.count == 3 || p.count == 4, p[0] == "ses", let s = Pak.ad[p.count == 4 ? p[1] : ""], let k = p.last, k.utf8.count == 36, k.hasSuffix(".mp3") else { return nil }
        let c = Array(k.utf8)
        var h = [UInt8](repeating: 0, count: 17)
        func hane(_ b: UInt8) -> UInt8? { b >= 48 && b <= 57 ? b - 48 : b >= 97 && b <= 102 ? b - 87 : nil }
        for i in 0..<16 {
            guard let x = hane(c[2 * i]), let y = hane(c[2 * i + 1]) else { return nil }
            h[i] = x << 4 | y
        }
        h[16] = UInt8(s)
        var lo = 0, hi = n - 1
        while lo <= hi {
            let m = (lo + hi) / 2, o = 12 + m * 24
            var fark = 0
            for i in 0..<17 where fark == 0 { fark = Int(d[o + i]) - Int(h[i]) }
            if fark < 0 { lo = m + 1 } else if fark > 0 { hi = m - 1 } else {
                let u = Int(d[o + 17]) << 16 | Int(d[o + 18]) << 8 | Int(d[o + 19])
                let y = UInt64(d[o + 20]) << 24 | UInt64(d[o + 21]) << 16 | UInt64(d[o + 22]) << 8 | UInt64(d[o + 23])
                kilit.lock(); defer { kilit.unlock() }
                do { try f.seek(toOffset: y); let b = try f.read(upToCount: u); return b?.count == u ? b : nil } catch { return nil }
            }
        }
        return nil
    }
}

/// dil://program/... isteklerini uygulamanın içindeki dosyalardan karşılar.
final class Dosyalar: NSObject, WKURLSchemeHandler {
    private static let kok = Bundle.main.bundleURL.appendingPathComponent("program", isDirectory: true).standardizedFileURL
    /// Ses paketi: önce Dosyalar uygulamasından konan (Belgeler), yoksa uygulamanın içindeki. Böylece haftalık yenilemede ses paketi yeniden taşınmaz.
    static let belgeler = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    let pak: Pak?
    override init() { pak = Pak(Dosyalar.belgeler) ?? Pak(Dosyalar.kok); super.init() }
    private static let tur = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "webp": "image/webp", "mp3": "audio/mpeg"]

    func webView(_ w: WKWebView, start i: WKURLSchemeTask) {
        guard let u = i.request.url else { return }
        let y = String(u.path.drop(while: { $0 == "/" }))
        var t = "audio/webm"
        var b = pak?.al(y)
        if b == nil {
            let p = Dosyalar.kok.appendingPathComponent(y).standardizedFileURL
            if p.path.hasPrefix(Dosyalar.kok.path + "/") { b = try? Data(contentsOf: p); t = Dosyalar.tur[p.pathExtension] ?? "application/octet-stream" }
        }
        var kod = b == nil ? 404 : 200
        var v = b ?? Data()
        var bas = ["Content-Type": b == nil ? "text/plain" : t, "Cache-Control": "no-store", "Accept-Ranges": "bytes"]
        // ses öğesi parça parça ister
        if b != nil, let r = i.request.value(forHTTPHeaderField: "Range"), r.hasPrefix("bytes=") {
            let q = r.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
            if let x = q.first.flatMap({ Int($0) }), x < v.count {
                let z = min(q.count > 1 ? Int(q[1]) ?? v.count - 1 : v.count - 1, v.count - 1)
                if z >= x { bas["Content-Range"] = "bytes \(x)-\(z)/\(v.count)"; v = v.subdata(in: x..<(z + 1)); kod = 206 }
            }
        }
        bas["Content-Length"] = String(v.count)
        i.didReceive(HTTPURLResponse(url: u, statusCode: kod, httpVersion: "HTTP/1.1", headerFields: bas)!)
        i.didReceive(v)
        i.didFinish()
    }

    func webView(_ w: WKWebView, stop i: WKURLSchemeTask) { }   // istekler aynı anda karşılanır, durdurulacak iş kalmaz
}

/// Kayıtların uygulama içindeki kopyası (bir önceki hâliyle birlikte)
enum Kayit {
    private static let yer: URL = {
        let u = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        return u
    }()
    static func oku() -> String {
        for a in ["kayit.json", "kayit.eski.json"] {
            if let d = try? Data(contentsOf: yer.appendingPathComponent(a)), (try? JSONSerialization.jsonObject(with: d)) != nil, let s = String(data: d, encoding: .utf8) { return s }
        }
        return ""
    }
    static func yaz(_ s: String) {
        let y = yer.appendingPathComponent("kayit.json"), e = yer.appendingPathComponent("kayit.eski.json")
        if let d = try? Data(contentsOf: y) { try? d.write(to: e, options: .atomic) }
        try? Data(s.utf8).write(to: y, options: .atomic)
    }
}

final class Ekran: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, UIDocumentPickerDelegate {
    private var web: WKWebView!
    private var gecici: URL?
    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        let zemin = UIColor(red: 0xF6 / 255, green: 0xF3 / 255, blue: 0xEC / 255, alpha: 1)
        view.backgroundColor = zemin
        try? AVAudioSession.sharedInstance().setCategory(.playback)   // sessiz anahtarı açıkken de duyulsun
        let a = WKWebViewConfiguration()
        let dosyalar = Dosyalar(), sesli = dosyalar.pak != nil
        a.setURLSchemeHandler(dosyalar, forURLScheme: "dil")
        a.allowsInlineMediaPlayback = true
        a.mediaTypesRequiringUserActionForPlayback = []
        a.userContentController.add(self, name: "dil")
        let j = (try? JSONEncoder().encode([Kayit.oku()])).flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        a.userContentController.addUserScript(WKUserScript(source: "window.DIL_KAYIT=\(j)[0];window.DIL_SES=\(sesli);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: view.bounds, configuration: a)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = zemin
        web.scrollView.backgroundColor = zemin
        web.scrollView.contentInsetAdjustmentBehavior = .never   // güvenli alanı sayfa kendi ayarlar
        web.allowsBackForwardNavigationGestures = true
        web.navigationDelegate = self
        view.addSubview(web)
        // program çevrimdışıdır: ağa giden her istek (resim, ses, fetch, soket) WebKit'in içinde engellenir; kural derlenemezse sayfa yine açılır
        let kural = #"[{"trigger":{"url-filter":"^https?:"},"action":{"type":"block"}},{"trigger":{"url-filter":"^wss?:"},"action":{"type":"block"}}]"#
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "cevrimdisi", encodedContentRuleList: kural) { [weak self] l, _ in
            if let l = l { self?.web.configuration.userContentController.add(l) }
            self?.ac()
        }
        if !sesli {   // klasör Dosyalar'da görünsün diye bir not bırakılır; paket konup programa dönülünce ekran yeniden kurulur
            try? Data("ses.pak ve ses.dzn dosyalarını bu klasöre koyup programa dönün.\n".utf8).write(to: Dosyalar.belgeler.appendingPathComponent("Ses paketini buraya koyun.txt"))
            NotificationCenter.default.addObserver(self, selector: #selector(sesGeldiMi), name: UIApplication.didBecomeActiveNotification, object: nil)
        }
        NotificationCenter.default.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: .main) { [weak self] _ in self?.web.evaluateJavaScript("window.dilArkaPlan&&dilArkaPlan()", completionHandler: nil) }
    }

    @objc private func sesGeldiMi() { if Pak(Dosyalar.belgeler) != nil { NotificationCenter.default.removeObserver(self); view.window?.rootViewController = Ekran() } }
#if DENEME
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {   // yalnız sınama derlemesi: betiği çalıştırır, sonucu dosyaya yazar
        let o = ProcessInfo.processInfo.environment
        guard let b = o["DIL_BETIK"], let c = o["DIL_SONUC"], let j = try? String(contentsOfFile: b, encoding: .utf8) else { return }
        // Swift'e özgü sarmalayıcı kullanılmaz: libswiftWebKit.dylib yalnız iOS 26'da var, eski sürümde program açılmaz
        w.__callAsyncJavaScript(j, arguments: [:], inFrame: nil, in: .page) { v, e in
            let m = v as? String ?? (e.map { "HATA " + String(describing: $0) } ?? "bos")
            try? Data(m.utf8).write(to: URL(fileURLWithPath: c), options: .atomic)
        }
    }
#endif
    private func ac() { web.load(URLRequest(url: URL(string: "dil://program/index.html")!)) }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { ac() }   // bellek darlığında sayfa kapanırsa yeniden açılır; kayıtlar durur
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) { decisionHandler(a.request.url?.scheme == "dil" ? .allow : .cancel) }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let o = m.body as? [String: Any], let i = o["is"] as? String, let v = o["v"] as? String else { return }
        if i == "kaydet" { Kayit.yaz(v) } else if i == "dosya" {
            let ad = (o["ad"] as? String ?? "yedek.json").replacingOccurrences(of: "/", with: "-")
            let u = FileManager.default.temporaryDirectory.appendingPathComponent(ad)
            do { try Data(v.utf8).write(to: u, options: .atomic) } catch { bitti("hata"); return }
            gecici = u
            let p = UIDocumentPickerViewController(forExporting: [u], asCopy: true)
            p.delegate = self
            present(p, animated: true)
        }
    }
    private func bitti(_ d: String) {
        if let g = gecici { try? FileManager.default.removeItem(at: g); gecici = nil }
        web.evaluateJavaScript("window.dilDosyaBitti&&dilDosyaBitti('\(d)')", completionHandler: nil)
    }
    func documentPicker(_ c: UIDocumentPickerViewController, didPickDocumentsAt u: [URL]) { bitti("tamam") }
    func documentPickerWasCancelled(_ c: UIDocumentPickerViewController) { bitti("vazgec") }
}

/// Kullanılırken ekran kararmasın; beş dakika dokunulmazsa telefonun kendi süresi geçerli olsun.
final class Pencere: UIWindow {
    private var z: Timer?
    func dokunuldu() {
        UIApplication.shared.isIdleTimerDisabled = true
        z?.invalidate()
        z = Timer.scheduledTimer(withTimeInterval: 300, repeats: false) { _ in UIApplication.shared.isIdleTimerDisabled = false }
    }
    override func sendEvent(_ e: UIEvent) {
        if e.type == .touches, e.allTouches?.contains(where: { $0.phase == .began }) == true { dokunuldu() }
        super.sendEvent(e)
    }
}

@main
final class Uygulama: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = Pencere(frame: UIScreen.main.bounds)
        w.rootViewController = Ekran()
        w.makeKeyAndVisible()
        w.dokunuldu()
        window = w
        return true
    }
}
