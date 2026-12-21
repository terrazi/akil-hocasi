# eSpeak-NG (kural tabanlı, makine öğrenmesi yok) ile İngilizce metni PCM / WAV'a çevirir.
# Kütüphane: pip paketi espeakng-loader (libespeak-ng.so + veri). Kullanım: from tools_espeak import sentez
import ctypes, sys, wave, struct
sys.path.insert(0, '/home/claude/espk/lib')
import espeakng_loader
_lib = ctypes.CDLL(espeakng_loader.get_library_path())
_CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
_veri = []
def _cb(wav, n, ev):
    if wav and n > 0: _veri.append(ctypes.string_at(wav, n * 2))
    return 0
_cbf = _CB(_cb)
_lib.espeak_Initialize.restype = ctypes.c_int
HIZ = 22050
def baslat():
    global HIZ
    r = _lib.espeak_Initialize(1, 0, espeakng_loader.get_data_path().encode(), 0)
    if r < 0: raise RuntimeError('espeak_Initialize ' + str(r))
    HIZ = r
    _lib.espeak_SetSynthCallback(_cbf)
baslat()
def ayarla(ses='en-us+f3', hiz=135, perde=55):
    _lib.espeak_SetVoiceByName(ses.encode())
    _lib.espeak_SetParameter(1, hiz, 0)      # espeakRATE (kelime/dk)
    _lib.espeak_SetParameter(3, perde, 0)    # espeakPITCH (0-100)
def sentez(metin):
    del _veri[:]
    b = metin.encode('utf-8') + b'\0'
    _lib.espeak_Synth(b, len(b), 0, 1, 0, 1, None, None)
    _lib.espeak_Synchronize()
    return b''.join(_veri)
def wav_yaz(yol, pcm):
    w = wave.open(yol, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(HIZ); w.writeframes(pcm); w.close()
if __name__ == '__main__':
    ayarla()
    for m in ['good morning', 'My name is Ali.', 'I am fine, thank you.']:
        pcm = sentez(m); print(m, len(pcm) / 2 / HIZ, 's', 'hız', HIZ)
        wav_yaz('/tmp/es_' + m.split()[0].lower() + '.wav', pcm)
