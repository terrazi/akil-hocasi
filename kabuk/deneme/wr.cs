// WebView2 istek karşılama yollarını gerçek Windows'ta karşılaştırır: wr.exe <yol 1..7> <günlük>
using System; using System.Collections.Generic; using System.IO; using System.Text; using System.Threading.Tasks; using System.Windows.Forms; using Microsoft.Web.WebView2.Core; using Microsoft.Web.WebView2.WinForms;
class P : Form {
    static string G; static int M; static void Y(string m) { File.AppendAllText(G, m + "\r\n"); }
    [STAThread] static void Main(string[] a) { M = int.Parse(a[0]); G = a[1]; Application.ThreadException += delegate(object s, System.Threading.ThreadExceptionEventArgs e) { Y("HATA " + e.Exception); }; Application.Run(new P()); }
    WebView2 w = new WebView2(); CoreWebView2Environment o;
    P() { w.Dock = DockStyle.Fill; Controls.Add(w); Load += async delegate { await K(); }; Timer t = new Timer(); t.Interval = 7000; t.Tick += delegate { Close(); }; t.Start(); }
    async Task K() {
        try {
            CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "kitaplik", "x64"));
            CoreWebView2EnvironmentOptions op = M == 5 ? new CoreWebView2EnvironmentOptions(null, null, null, false, new List<CoreWebView2CustomSchemeRegistration> { new CoreWebView2CustomSchemeRegistration("dil") { TreatAsSecure = true, HasAuthorityComponent = true } }) : new CoreWebView2EnvironmentOptions(M == 2 ? "--remote-debugging-port=9333" : "");
            o = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Path.GetTempPath(), "wr" + M + "_" + DateTime.Now.Ticks), op); await w.EnsureCoreWebView2Async(o); CoreWebView2 c = w.CoreWebView2; Y("surum " + o.BrowserVersionString);
            c.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e) { Y("basladi " + e.Uri); }; c.NavigationCompleted += delegate(object s, CoreWebView2NavigationCompletedEventArgs e) { Y("bitti " + e.IsSuccess + " " + e.WebErrorStatus + " baslik=" + c.DocumentTitle); };
            EventHandler<CoreWebView2WebResourceRequestedEventArgs> f = delegate(object s, CoreWebView2WebResourceRequestedEventArgs e) { try { Y("ISTEK " + e.Request.Uri + " " + e.ResourceContext); if (M != 3) e.Response = o.CreateWebResourceResponse(new MemoryStream(Encoding.UTF8.GetBytes("<title>TAMAM</title><script>fetch('/a.txt').then(function(r){return r.text()}).then(function(t){document.title='TAMAM2 '+t.length})</script>")), 200, "OK", "Content-Type: text/html"); } catch (Exception x) { Y("istek hatasi " + x); } };
            if (M == 6) { c.WebResourceRequested += f; c.AddWebResourceRequestedFilter("https://*", CoreWebView2WebResourceContext.All); } else if (M != 4) { c.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All); c.WebResourceRequested += f; }
            if (M == 4) { string d = Path.Combine(Path.GetTempPath(), "wrd"); Directory.CreateDirectory(d); File.WriteAllText(Path.Combine(d, "index.html"), "<title>TAMAM</title>"); c.SetVirtualHostNameToFolderMapping("dil.yerel", d, CoreWebView2HostResourceAccessKind.Allow); }
            c.Navigate(M == 3 ? "https://example.com/" : M == 5 ? "dil://program/index.html" : M == 7 ? "https://dil.localhost/index.html" : "https://dil.yerel/index.html"); await Task.Delay(5000); Y("son baslik=" + c.DocumentTitle + " " + c.Source);
        } catch (Exception x) { Y("HATA " + x); }
    }
}
