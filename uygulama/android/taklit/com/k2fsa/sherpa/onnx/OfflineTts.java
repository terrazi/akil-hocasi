package com.k2fsa.sherpa.onnx;

/** Yalnızca tür denetimi için. */
public class OfflineTts {
  public OfflineTts(android.content.res.AssetManager am, OfflineTtsConfig c) {}

  public GeneratedAudio generate(String metin, int sid, float hiz) {
    return new GeneratedAudio();
  }
}
