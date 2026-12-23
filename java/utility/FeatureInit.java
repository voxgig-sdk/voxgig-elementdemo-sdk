package voxgig.elementdemosdk.utility;

import java.util.Map;

import voxgig.elementdemosdk.core.Context;
import voxgig.elementdemosdk.core.Feature;

final class FeatureInit {

  private FeatureInit() {}

  static void featureInit(Context ctx, Feature f) {
    Map<String, Object> fopts = Option.featureOptions(ctx, f.getName());
    if (Boolean.TRUE.equals(fopts.get("active"))) {
      f.init(ctx, fopts);
    }
  }
}
