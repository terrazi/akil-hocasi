package org.vosk;

/** Yalnızca bilgisayardaki tür denetimi için: gerçek sınıf vosk-android kitaplığından gelir. */
public class Recognizer implements AutoCloseable {
  public Recognizer(Model model, float ornekHizi) throws java.io.IOException {}

  public boolean acceptWaveForm(short[] veri, int adet) {
    return false;
  }

  public String getResult() {
    return "";
  }

  public String getPartialResult() {
    return "";
  }

  public String getFinalResult() {
    return "";
  }

  public void reset() {}

  @Override
  public void close() {}
}
