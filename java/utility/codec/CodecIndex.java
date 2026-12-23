package voxgig.elementdemosdk.utility.codec;

import java.util.LinkedHashMap;
import java.util.Map;

import voxgig.elementdemosdk.core.Utility;

/** The body codecs this model's points use; generated per model. */
public final class CodecIndex {

  private CodecIndex() {}

  public static Map<String, Object> codec() {
    Map<String, Object> codec = new LinkedHashMap<>();
    return codec;
  }

  public static Utility.CtxFn<String> multipartBoundary() {
    return null;
  }
}
