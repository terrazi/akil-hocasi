// ses.pak + ses.dzn okuyucu: karma sırasında ikili arama. Dizin bellekte (ses başına 24 bayt), ses gerektiğinde dosyadan okunur.
using System; using System.IO;
public sealed class Pak {
    readonly byte[] d; readonly int n; readonly FileStream f; static readonly string[] Ad = { "", "bella", "michael", "emma", "tr" };
    public Pak(string klasor) {
        d = File.ReadAllBytes(Path.Combine(klasor, "ses.dzn")); if (d.Length < 12 || d[0] != 'D' || d[4] != '1') throw new InvalidDataException("ses.dzn"); n = d[8] << 24 | d[9] << 16 | d[10] << 8 | d[11];
        f = new FileStream(Path.Combine(klasor, "ses.pak"), FileMode.Open, FileAccess.Read, FileShare.Read);
    }
    public int Adet { get { return n; } }
    static int Hane(char c) { return c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : -1; }
    // yol: "ses/ab/<32 hane>.mp3" ya da "ses/emma/ab/<32 hane>.mp3"; pakette yoksa null
    public byte[] Al(string yol) {
        string[] p = yol.Split(new char[] { '/' }); if (p.Length < 3 || p[0] != "ses") return null; string a = p.Length == 4 ? p[1] : ""; int s = Array.IndexOf(Ad, a); string k = p[p.Length - 1]; if (s < 0 || k.Length != 36 || !k.EndsWith(".mp3")) return null;
        byte[] h = new byte[17]; for (int i = 0; i < 16; i++) { int x = Hane(k[2 * i]), y = Hane(k[2 * i + 1]); if (x < 0 || y < 0) return null; h[i] = (byte)(x << 4 | y); } h[16] = (byte)s;
        int lo = 0, hi = n - 1; while (lo <= hi) {
            int m = (lo + hi) >> 1, o = 12 + m * 24, c = 0; for (int i = 0; i < 17 && c == 0; i++) c = d[o + i] - h[i]; if (c < 0) lo = m + 1; else if (c > 0) hi = m - 1; else {
                int u = d[o + 17] << 16 | d[o + 18] << 8 | d[o + 19]; long y = (long)(uint)(d[o + 20] << 24 | d[o + 21] << 16 | d[o + 22] << 8 | d[o + 23]); byte[] b = new byte[u]; lock (f) { f.Position = y; int t = 0; while (t < u) { int r = f.Read(b, t, u - t); if (r <= 0) return null; t += r; } } return b; } }
        return null;
    }
}
