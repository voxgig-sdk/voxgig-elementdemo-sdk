package voxgig.elementdemosdk.utility;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import voxgig.elementdemosdk.core.Context;
import voxgig.elementdemosdk.core.Spec;
import voxgig.elementdemosdk.utility.struct.Struct;

final class PrepareAuth {

  private PrepareAuth() {}

  static final String CRED_NAME = "authorization";

  // The client's auth.name option, when set, replaces the name the API declares.
  static String authName(Context ctx) {
    Object name = Option.option(ctx, Option.OPTION.get("auth.name"));
    return name instanceof String && !"".equals(name)
        ? ((String) name).toLowerCase(java.util.Locale.ROOT) : CRED_NAME;
  }

  // A header the caller set under the scheme's name in another case is not
  // cleared, and goes out.
  static boolean ownSpelled(Context ctx, Map<String, Object> headers) {
    String declared = authName(ctx);
    if (null != headers) {
      for (String key : headers.keySet()) {
        String lower = String.valueOf(key).toLowerCase(java.util.Locale.ROOT);
        if (lower.equals(CRED_NAME) || lower.equals(declared)) {
          return true;
        }
      }
    }
    return false;
  }

  // Whether a credential went onto this request under the scheme's name, kept on
  // the call's context for the error a 401 or 403 becomes. None where the secrets
  // feature places the credential, later and perhaps on another thread.
  static void credentialMark(Context ctx, boolean sent) {
    if (null == ctx.out || Option.secretsActive(ctx)) {
      return;
    }
    if (!sent && null != ctx.spec && ownSpelled(ctx, ctx.spec.headers)) {
      return;
    }
    Map<String, Object> mark = new LinkedHashMap<>();
    mark.put("sent", sent);
    if (!sent) {
      Map<String, Object> scheme = Option.authScheme(ctx);
      Object needs = null != scheme ? scheme.get("needs") : null;
      if (!(needs instanceof List)) {
        needs = null == ctx.config ? null : ctx.config.get("needs");
      }
      List<Object> listed = needs instanceof List ? new ArrayList<Object>((List<?>) needs) : new ArrayList<Object>();
      List<Object> unset = new ArrayList<>();
      for (Object need : listed) {
        Object value = Option.optionAt(ctx, String.valueOf(need));
        if (!(value instanceof String) || ((String) value).isEmpty()) {
          unset.add(need);
        }
      }
      mark.put("off", Boolean.FALSE.equals(Option.option(ctx, Option.OPTION.get("auth.active"))));
      mark.put("needs", listed);
      mark.put("unset", unset);
    }
    ctx.out.put("credential", mark);
  }

  static Spec prepareAuth(Context ctx) {
    Spec spec = ctx.spec;
    if (spec == null) {
      throw ctx.makeError("auth_no_spec",
          "Expected context spec property to be defined.");
    }

    Map<String, Object> headers = spec.headers;

    // A call passing the credential header as an argument its operation
    // declares sends that value, under the declared or the run-time name.
    String declared = authName(ctx);
    List<Object> own = new ArrayList<>();
    for (Param.CallArg arg : Param.callArgs(ctx, "header")) {
      String wire = arg.wire().toLowerCase(java.util.Locale.ROOT);
      if (arg.val() != null && (wire.equals(CRED_NAME) || wire.equals(declared))) {
        own.add(arg.val());
      }
    }
    // A call's own header of that name is the caller's credential too.
    Map<String, Object> call = null == ctx.ctrl ? null : ctx.ctrl.headers;
    if (null != call) {
      for (Map.Entry<String, Object> e : call.entrySet()) {
        String key = String.valueOf(e.getKey()).toLowerCase(java.util.Locale.ROOT);
        if (e.getValue() != null && (key.equals(CRED_NAME) || key.equals(declared))) {
          own.add(e.getValue());
        }
      }
    }
    if (!own.isEmpty()) {
      // A redirect to another origin drops what the registry knows.
      for (Object val : own) {
        ctx.utility.cleanAdd.apply(ctx, Struct.stringify(val));
      }
      credentialMark(ctx, true);
      return spec;
    }

    // A client with auth switched off sends no credential.
    if (Boolean.FALSE.equals(Option.option(ctx, Option.OPTION.get("auth.active")))) {
      headers.remove(CRED_NAME);
      credentialMark(ctx, false);
      return spec;
    }

    Map<String, Object> scheme = Option.authScheme(ctx);

    Object ap = Option.option(ctx, Option.OPTION.get("auth.prefix"));
    String prefix = ap instanceof String ? (String) ap : "";

    String name = authName(ctx);

    // A credential left under the declared name would travel beside the renamed one.
    if (!name.equals(CRED_NAME)) {
      headers.remove(CRED_NAME);
    }

    Object given = Option.slotOption(ctx, scheme, null);
    String cred = given instanceof String ? (String) given : "";
    boolean sent = !cred.isEmpty();

    if (sent) {
      // A raw credential (empty prefix, e.g. an apiKey scheme) must go in
      // as-is; only a non-empty prefix (Bearer/Basic/OAuth) is space-joined.
      if ("".equals(prefix)) {
        headers.put(name, cred);
      }
      else {
        headers.put(name, prefix + " " + cred);
      }
    }
    else {
      headers.remove(name);
    }

    credentialMark(ctx, sent);
    return spec;
  }
}
