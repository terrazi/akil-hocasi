package com.k2fsa.sherpa.onnx;

/** Yalnızca bilgisayardaki tür denetimi için; gerçeği sherpa-onnx kitaplığından gelir. */
public class OnlineStream {
  public void acceptWaveform(float[] ornekler, int ornekHizi) {}

  public void inputFinished() {}

  public void release() {}
}
