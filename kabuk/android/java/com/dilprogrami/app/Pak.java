package com.dilprogrami.app;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;

import java.io.ByteArrayOutputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;

/** ses.pak + ses.dzn okuyucu: karma sırasında ikili arama. Dizin bellekte, ses gerektiğinde paketten okunur. */
final class Pak {
    private static final String[] AD = {"", "bella", "michael", "emma", "tr"};
    private final byte[] d;
    private final int n;
    private final AssetFileDescriptor dosya;   // SAKLANMALI: bırakılırsa bellek temizliği dosyayı kapatır, bütün sesler susar
    private final FileInputStream akis;
    private final FileChannel kanal;
    private final long bas;

    Pak(AssetManager a) throws IOException {
        d = oku(a.open("program/ses.dzn"));
        if (d.length < 12 || d[0] != 'D' || d[4] != '1') {
            throw new IOException("ses.dzn");
        }
        n = (d[8] & 255) << 24 | (d[9] & 255) << 16 | (d[10] & 255) << 8 | d[11] & 255;
        dosya = a.openFd("program/ses.pak");   // sıkıştırılmadan paketlenir
        bas = dosya.getStartOffset();
        akis = new FileInputStream(dosya.getFileDescriptor());
        kanal = akis.getChannel();
    }

    static byte[] oku(InputStream g) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream(Math.max(8192, g.available()));
            byte[] b = new byte[65536];
            for (int r; (r = g.read(b)) > 0; ) {
                o.write(b, 0, r);
            }
            return o.toByteArray();
        } finally {
            g.close();
        }
    }

    /** yol: "ses/ab/(32 hane).mp3" ya da "ses/emma/ab/(32 hane).mp3"; pakette yoksa null */
    byte[] al(String yol) throws IOException {
        String[] p = yol.split("/");
        if (p.length < 3 || p.length > 4 || !p[0].equals("ses")) {
            return null;
        }
        int s = -1;
        String a = p.length == 4 ? p[1] : "";
        for (int i = 0; i < AD.length; i++) {
            if (AD[i].equals(a)) {
                s = i;
            }
        }
        String k = p[p.length - 1];
        if (s < 0 || k.length() != 36 || !k.endsWith(".mp3")) {
            return null;
        }
        byte[] h = new byte[17];
        for (int i = 0; i < 16; i++) {
            int x = Character.digit(k.charAt(2 * i), 16);
            int y = Character.digit(k.charAt(2 * i + 1), 16);
            if (x < 0 || y < 0) {
                return null;
            }
            h[i] = (byte) (x << 4 | y);
        }
        h[16] = (byte) s;
        int lo = 0;
        int hi = n - 1;
        while (lo <= hi) {
            int m = (lo + hi) >>> 1;
            int o = 12 + m * 24;
            int c = 0;
            for (int i = 0; i < 17 && c == 0; i++) {
                c = (d[o + i] & 255) - (h[i] & 255);
            }
            if (c < 0) {
                lo = m + 1;
            } else if (c > 0) {
                hi = m - 1;
            } else {
                int u = (d[o + 17] & 255) << 16 | (d[o + 18] & 255) << 8 | d[o + 19] & 255;
                long y = ((long) (d[o + 20] & 255) << 24 | (d[o + 21] & 255) << 16 | (d[o + 22] & 255) << 8 | d[o + 23] & 255) + bas;
                ByteBuffer b = ByteBuffer.allocate(u);
                while (b.hasRemaining()) {
                    int r = kanal.read(b, y + b.position());
                    if (r <= 0) {
                        return null;
                    }
                }
                return b.array();
            }
        }
        return null;
    }
}
