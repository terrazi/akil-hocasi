// Gürcüce ve İngilizce dil programı: Windows penceresi. Bütün dosyalar yanındaki "program" klasöründen okunur; internete çıkılmaz.
using System; using System.Collections.Generic; using System.Drawing; using System.IO; using System.Reflection; using System.Runtime.InteropServices; using System.Text; using System.Threading; using System.Threading.Tasks; using System.Web.Script.Serialization; using System.Windows.Forms;
using Microsoft.Web.WebView2.Core; using Microsoft.Web.WebView2.WinForms;
[assembly: AssemblyTitle("Gürcüce ve İngilizce")] [assembly: AssemblyProduct("Dil Programı")] [assembly: AssemblyVersion("1.0.0.0")]
static class Program {
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v); [DllImport("user32.dll")] static extern bool SetProcessDPIAware(); [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindow(string s, string b); [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n); [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    public const string Baslik = "Gürcüce ve İngilizce";
    [STAThread] static void Main(string[] a) {
        bool ilk; using (new Mutex(true, "DilProgrami-tek-pencere", out ilk)) {
            if (!ilk) { IntPtr h = FindWindow(null, Baslik); if (h != IntPtr.Zero) { if (IsIconic(h)) ShowWindow(h, 9); SetForegroundWindow(h); } return; }   // ikinci pencere açılmaz: kayıtlar karışmasın
            try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { try { SetProcessDPIAware(); } catch { } }
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false); Application.Run(new Pencere(Array.IndexOf(a, "--deneme") >= 0));
        }
    }
}
sealed class Pencere : Form {
    /* DİKKAT: mono, .NET Frameworkʼte olmayan yeni işlevleri de derler (TrimStart(char), Split(string)…); gerçek Windowsʼta deneme/windows.py hepsini çözüp denetler */ const string Kok = "https://dil.localhost/"; readonly WebView2 web = new WebView2(); readonly string yer = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "program"), veri = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DilProgrami"); readonly bool deneme; Pak pak; bool kapaniyor; CoreWebView2Environment ortam; readonly JavaScriptSerializer js = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    string KayitYolu { get { return Path.Combine(veri, "kayit.json"); } }
    public Pencere(bool deneme) {
        this.deneme = deneme; Text = Program.Baslik; BackColor = Color.FromArgb(0xf6, 0xf3, 0xec); Rectangle e = Screen.PrimaryScreen.WorkingArea; float o; using (Graphics c = CreateGraphics()) o = c.DpiX / 96f; Size = new Size(Math.Min((int)(1240 * o), e.Width), Math.Min((int)(860 * o), e.Height)); MinimumSize = new Size((int)(380 * o), (int)(520 * o)); StartPosition = FormStartPosition.Manual; Location = new Point(e.Left + (e.Width - Width) / 2, e.Top + (e.Height - Height) / 2);   /* CenterScreen yetmez: CreateGraphics pencereyi önceden kurar, küçük ekranda sağdan taşıyordu */
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
        web.Dock = DockStyle.Fill; web.DefaultBackgroundColor = BackColor; Controls.Add(web); Load += async delegate { await Kur(); }; FormClosing += Kapan;
    }
    async Task Kur() {
        try {
            Directory.CreateDirectory(veri); pak = new Pak(yer); string m = RuntimeInformation.ProcessArchitecture == Architecture.X86 ? "x86" : RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "arm64" : "x64"; CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "kitaplik", m));
            ortam = await CoreWebView2Environment.CreateAsync(null, Path.Combine(veri, "tarayici"), new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required" + (deneme ? " --remote-debugging-port=9222 --remote-allow-origins=*" : ""))   /* yalnız --deneme ile: sınama betiği bağlanır */); await web.EnsureCoreWebView2Async(ortam);
        } catch (WebView2RuntimeNotFoundException) { Hata("Bu bilgisayarda programın penceresini açan Microsoft Edge WebView2 bileşeni yok. Windows 11ʼde hazır gelir; Windows 10ʼda Microsoft Edgeʼi güncellemek ya da Microsoftʼun sitesinden “WebView2 Runtime” kurmak yeterlidir. Kurduktan sonra program internetsiz çalışır."); return; }
        catch (Exception x) { Hata("Program açılamadı. Klasördeki dosyalar eksik olabilir; programı yeniden kurmayı dene.\n\n" + x.Message); return; }
        CoreWebView2 c = web.CoreWebView2; CoreWebView2Settings s = c.Settings; s.AreDefaultContextMenusEnabled = false; s.AreDevToolsEnabled = deneme; s.IsStatusBarEnabled = false; s.AreBrowserAcceleratorKeysEnabled = false; s.IsPasswordAutosaveEnabled = false; s.IsGeneralAutofillEnabled = false; s.IsSwipeNavigationEnabled = false;
        Yaz("surum " + ortam.BrowserVersionString); c.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All); c.WebResourceRequested += Istek; c.WebMessageReceived += Ileti; c.NewWindowRequested += delegate (object g, CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; };
        c.NavigationStarting += delegate (object g, CoreWebView2NavigationStartingEventArgs e) { if (!e.Uri.StartsWith(Kok)) e.Cancel = true; };
        c.ProcessFailed += delegate (object g, CoreWebView2ProcessFailedEventArgs e) { if (e.ProcessFailedKind != CoreWebView2ProcessFailedKind.BrowserProcessExited) try { c.Reload(); } catch { } };   // kayıtlar depoda durur
        await c.AddScriptToExecuteOnDocumentCreatedAsync("window.DIL_KAYIT=" + js.Serialize(KayitOku()) + ";"); c.Navigate(Kok + "index.html");
    }
    void Hata(string m) { MessageBox.Show(this, m, Text, MessageBoxButtons.OK, MessageBoxIcon.Warning); kapaniyor = true; Close(); }

    /* ---- dosyalar: ağdan hiçbir şey istenmez ---- */
    static readonly Dictionary<string, string> Tur = new Dictionary<string, string> { { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".webp", "image/webp" }, { ".mp3", "audio/mpeg" }, { ".png", "image/png" } };
    /* yalnız --deneme: gerçek bilgisayar sınamasında iz bırakır */
    void Yaz(string m) { if (deneme) try { File.AppendAllText(Path.Combine(veri, "gunluk.txt"), m + "\r\n"); } catch { } }
    void Istek(object g, CoreWebView2WebResourceRequestedEventArgs e) { try { Karsila(e); } catch (Exception x) { Yaz("istek " + x); } }
    void Karsila(CoreWebView2WebResourceRequestedEventArgs e) {
        string u = e.Request.Uri; if (u.StartsWith("data:") || u.StartsWith("blob:")) return; byte[] b = null; string t = "application/octet-stream";
        if (u.StartsWith(Kok)) try {
            string y = Uri.UnescapeDataString(new Uri(u).AbsolutePath.TrimStart(new char[] { '/' })); b = pak.Al(y); if (b != null) t = "audio/webm"; else {
                string p = Path.GetFullPath(Path.Combine(yer, y.Replace('/', Path.DirectorySeparatorChar))); if (p.StartsWith(yer + Path.DirectorySeparatorChar) && File.Exists(p)) { b = File.ReadAllBytes(p); if (!Tur.TryGetValue(Path.GetExtension(p), out t)) t = "application/octet-stream"; } }
        } catch { b = null; }
        Yaz(u.Substring(0, Math.Min(90, u.Length)) + " " + (b == null ? -1 : b.Length));
        e.Response = b == null ? ortam.CreateWebResourceResponse(null, 404, "Yok", "") : ortam.CreateWebResourceResponse(new MemoryStream(b), 200, "OK", "Content-Type: " + t + "\r\nContent-Length: " + b.Length + "\r\nCache-Control: no-store");
    }

    /* ---- kayıtlar: %LOCALAPPDATA%\DilProgrami\kayit.json (bir önceki hâli kayit.eski.json) ---- */
    string KayitOku() { foreach (string y in new[] { KayitYolu, Path.Combine(veri, "kayit.eski.json") }) try { string m = File.ReadAllText(y, Encoding.UTF8); js.DeserializeObject(m); return m; } catch { } return ""; }
    void KayitYaz(string m) { string g = Path.Combine(veri, "kayit.yeni.json"); try { File.WriteAllText(g, m, new UTF8Encoding(false)); if (File.Exists(KayitYolu)) File.Replace(g, KayitYolu, Path.Combine(veri, "kayit.eski.json")); else File.Move(g, KayitYolu); } catch { } }
    void Ileti(object g, CoreWebView2WebMessageReceivedEventArgs e) {
        if (!e.Source.StartsWith(Kok)) return; Dictionary<string, object> o; try { o = js.Deserialize<Dictionary<string, object>>(e.TryGetWebMessageAsString()); } catch { return; } string i = o.ContainsKey("is") ? o["is"] as string : null, v = o.ContainsKey("v") ? o["v"] as string : null; if (v == null) return;
        if (i == "kaydet") KayitYaz(v); else if (i == "dosya") BeginInvoke((Action)delegate { DosyaKaydet(o["ad"] as string ?? "yedek.json", v); });
    }
    void DosyaKaydet(string ad, string m) {
        string r = "vazgec"; foreach (char c in Path.GetInvalidFileNameChars()) ad = ad.Replace(c, '-'); using (SaveFileDialog d = new SaveFileDialog { FileName = ad, Filter = "Yedek dosyası (*.json)|*.json", DefaultExt = "json", InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), Title = "Yedeği kaydet" }) if (d.ShowDialog(this) == DialogResult.OK) try { File.WriteAllText(d.FileName, m, new UTF8Encoding(false)); r = "tamam"; } catch { r = "hata"; }
        web.CoreWebView2.ExecuteScriptAsync("window.dilDosyaBitti&&dilDosyaBitti('" + r + "')");
    }
    /* kapanırken son kayıt yazılsın, ses sussun */
    async void Kapan(object g, FormClosingEventArgs e) {
        if (kapaniyor || web.CoreWebView2 == null) return; e.Cancel = true; kapaniyor = true; try { await Task.WhenAny(web.CoreWebView2.ExecuteScriptAsync("window.dilArkaPlan&&dilArkaPlan()"), Task.Delay(1500)); await Task.Delay(150); } catch { } Close();
    }
}
