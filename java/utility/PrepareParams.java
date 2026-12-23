package voxgig.elementdemosdk.utility;

import java.util.LinkedHashMap;
import java.util.Map;

import voxgig.elementdemosdk.core.Context;
import voxgig.elementdemosdk.core.ParamDef;
import voxgig.elementdemosdk.core.Utility;

final class PrepareParams {

  private PrepareParams() {}

  static Map<String, Object> prepareParams(Context ctx) {
    Utility utility = ctx.utility;

    Map<String, Object> out = new LinkedHashMap<>();
    for (ParamDef pd : ParamDef.list(ctx.point)) {
      Object val = utility.param.apply(ctx, pd);
      if (val != null && pd.name() != null && !"".equals(pd.name())) {
        out.put(pd.name(), val);
      }
    }

    return out;
  }
}
