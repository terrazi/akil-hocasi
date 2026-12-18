# -*- coding: utf-8 -*-
"""Türk alfabesi sırası: a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z"""
ALFABE = 'abcçdefgğhıijklmnoöprsştuüvyz'
YER = {h: i for i, h in enumerate(ALFABE)}
def anahtar(s):
    s = s.replace("'", '').replace('-', ' ').lower()
    return [YER.get(h, 90 + ord(h) % 30) for h in s]
