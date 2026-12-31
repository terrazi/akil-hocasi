package com.k2fsa.sherpa.onnx;

/** Yalnızca tür denetimi için. */
public class SpeakerEmbeddingExtractor {
  public SpeakerEmbeddingExtractor(android.content.res.AssetManager am, SpeakerEmbeddingExtractorConfig c) {}

  public OnlineStream createStream() {
    return new OnlineStream();
  }

  public boolean isReady(OnlineStream s) {
    return false;
  }

  public float[] compute(OnlineStream s) {
    return new float[0];
  }
}
