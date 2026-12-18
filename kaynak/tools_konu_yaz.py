# -*- coding: utf-8 -*-
"""Konu verisinden içerik JS dosyası üretir."""
import io, sys

def esc(s):
    return str(s).replace("\\", "\\\\").replace("'", "\\'")

def yaz(dosya, baslik, sinif, ders, konular, cikti_kok=None):
    out = ["/* ===== %s ===== */" % baslik]
    for k in konular:
        kid, birim, ad, turler, bol = k[0], k[1], k[2], k[3], k[4]
        cikti = k[5] if len(k) > 5 else '%s.%d.%d.1' % (cikti_kok or ders.upper(), sinif, birim + 1)
        out.append("kKonu('%s', %d, '%s', %d, '%s', '%s', [%s], [" %
                   (kid, sinif, ders, birim, esc(ad), cikti,
                    ', '.join("'%s'" % t for t in turler)))
        for b in bol:
            out.append("  ['%s', [" % esc(b[0]))
            for c in b[1]:
                out.append("    ['%s', '%s']," % (esc(c[0]), esc(c[1])))
            out.append("  ], ['%s', '%s']]," % (esc(b[2]), esc(b[3])))
        out.append("]);\n")
    io.open(dosya, 'w', encoding='utf-8').write("\n".join(out))
    return len(konular)
