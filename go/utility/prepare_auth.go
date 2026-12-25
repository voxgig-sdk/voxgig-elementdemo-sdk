package utility

import (
	"slices"

	"strings"

	vs "github.com/voxgig-sdk/voxgig-elementdemo-sdk/go/utility/struct"

	"github.com/voxgig-sdk/voxgig-elementdemo-sdk/go/core"
)

type placement struct {
	where    string
	declared string
	name     string
	prefix   string
}

type placedName struct {
	where string
	name  string
}

// Where a scheme sends its credential, and under what name. A set of one
// scheme takes the client's auth.name and auth.prefix options, beneath which
// make-options sets the scheme's own.
func placementOf(ctx *core.Context, scheme map[string]any, lone bool) placement {
	auth := core.ToMapAny(scheme["auth"])
	where, _ := auth["in"].(string)
	if "" == where {
		where = "header"
	}
	fold := func(name string) string {
		if "header" == where {
			return strings.ToLower(name)
		}
		return name
	}
	declared, _ := auth["name"].(string)
	at := placement{where: where, declared: fold(declared)}
	at.name = at.declared
	prefix := auth["prefix"]
	if lone {
		if asked, ok := core.Option(ctx, core.OPTION["auth.name"]).(string); ok && "" != asked {
			at.name = fold(asked)
		}
		prefix = core.Option(ctx, core.OPTION["auth.prefix"])
	}
	at.prefix, _ = prefix.(string)
	return at
}

// The names a scheme's credential may sit under: the declared one and the
// client's own; a signature's header, which the hmac feature writes.
func namesOf(ctx *core.Context, scheme map[string]any, lone bool) []placedName {
	if "hmac" == scheme["kind"] {
		name, _ := core.ToMapAny(scheme["hmac"])["header"].(string)
		if "" == name {
			return nil
		}
		return []placedName{{where: "header", name: strings.ToLower(name)}}
	}
	at := placementOf(ctx, scheme, lone)
	return []placedName{{where: at.where, name: at.declared}, {where: at.where, name: at.name}}
}

// Sets the credential under a name, or with none removes it.
func place(ctx *core.Context, where string, name string, value any) {
	spec := ctx.Spec

	if nil == value {
		delete(spec.Headers, name)
	} else {
		spec.Headers[name] = value
	}
}

// What a scheme sends from the options. The secrets feature resolves at the
// transport, after this step, and places what it resolved for the call there:
// a value it held from an earlier call may since have been retracted.
func credential(ctx *core.Context, scheme map[string]any) string {
	cred, _ := optionValue(ctx, core.SlotId(scheme, "")).(string)
	return cred
}

func optionValue(ctx *core.Context, id string) any {
	if "" == id {
		return nil
	}
	return core.Option(ctx, core.OPTION[id])
}

// The header names of a set's schemes, declared and the client's own.
func headerNames(ctx *core.Context, schemes []map[string]any) []string {
	out := []string{}
	for _, scheme := range schemes {
		for _, at := range namesOf(ctx, scheme, 1 == len(schemes)) {
			if "header" == at.where {
				out = append(out, at.name)
			}
		}
	}
	return out
}

// A call's own header under a scheme's name is the caller's credential: each
// is registered, since a redirect to another origin drops what the registry knows.
func ownHeaders(ctx *core.Context, schemes []map[string]any) []string {
	named := headerNames(ctx, schemes)
	own := []string{}
	keep := func(name string, val any) {
		if nil != val && slices.Contains(named, name) {
			own = append(own, name)
			ctx.Utility.CleanAdd(ctx, vs.Stringify(val))
		}
	}
	for _, arg := range callArgs(ctx, "header") {
		keep(strings.ToLower(arg.wire), arg.val)
	}
	if nil != ctx.Ctrl {
		for key, val := range ctx.Ctrl.Headers {
			keep(strings.ToLower(key), val)
		}
	}
	return own
}

// The header names the request carries before this step places a credential:
// a caller's header under a scheme's name in another case is not cleared, and
// goes out.
func carriedHeaders(ctx *core.Context) []string {
	out := []string{}
	for key := range ctx.Spec.Headers {
		out = append(out, strings.ToLower(key))
	}
	return out
}

// Whether the set's credential went onto this request, kept on the call's
// context for the error a 401 or 403 becomes, with the feature it needed and
// lacked. A scheme this step did not place counts as sent where the caller's
// own header carries it, and with every one so carried there is no mark. None
// where the secrets or station feature places the credential, later and
// perhaps on another thread.
func credentialMark(ctx *core.Context, set map[string]any, lacking []map[string]any,
	carried []string, feature string) {
	if nil == ctx.Out || core.SecretsActive(ctx) {
		return
	}
	lone := 1 == len(core.SetSchemes(set))
	missing := []map[string]any{}
	for _, scheme := range lacking {
		held := false
		for _, at := range namesOf(ctx, scheme, lone) {
			held = held || ("header" == at.where && slices.Contains(carried, at.name))
		}
		if !held {
			missing = append(missing, scheme)
		}
	}
	if 0 == len(missing) {
		if 0 == len(lacking) {
			ctx.Out["credential"] = map[string]any{"sent": true}
		}
		return
	}
	needs := []any{}
	options, _ := set["option"].([]any)
	for _, id := range options {
		if text, ok := id.(string); ok {
			needs = append(needs, core.OptionPath(text))
		}
	}
	theirs := map[string]bool{}
	for _, scheme := range missing {
		for _, id := range core.ToMapAny(scheme["slot"]) {
			if text, ok := id.(string); ok {
				theirs[core.OptionPath(text)] = true
			}
		}
	}
	unset := []any{}
	for _, need := range needs {
		path, _ := need.(string)
		if value, _ := core.OptionAt(ctx, path).(string); theirs[path] && "" == value {
			unset = append(unset, need)
		}
	}
	mark := map[string]any{
		"sent": false, "off": false == core.Option(ctx, core.OPTION["auth.active"]),
		"needs": needs, "unset": unset,
	}
	if "" != feature {
		mark["feature"] = feature
	}
	ctx.Out["credential"] = mark
}

func prepareAuthUtil(ctx *core.Context) (*core.Spec, error) {
	spec := ctx.Spec
	if spec == nil {
		return nil, ctx.MakeError("auth_no_spec",
			"Expected context spec property to be defined.")
	}

	set := core.DeclaredSet(ctx)
	schemes := core.SetSchemes(set)
	lone := 1 == len(schemes)
	off := false == core.Option(ctx, core.OPTION["auth.active"])
	own := ownHeaders(ctx, schemes)

	// Every name the API's first set and this set send under is this step's,
	// and what it does not send there goes: a credential left under one would
	// travel beside the set's.
	first := []map[string]any{}
	if sets, _ := ctx.Config["sets"].([]any); 0 < len(sets) {
		first = core.SetSchemes(core.ToMapAny(sets[0]))
	}
	for i, scheme := range append(first, schemes...) {
		for _, at := range namesOf(ctx, scheme, lone && len(first) <= i) {
			if !("header" == at.where && slices.Contains(own, at.name)) {
				place(ctx, at.where, at.name, nil)
			}
		}
	}

	carried := carriedHeaders(ctx)
	// A call's own header under the scheme's name is its credential.
	ownCarries := func(scheme map[string]any) bool {
		for _, at := range namesOf(ctx, scheme, lone) {
			if "header" == at.where && slices.Contains(own, at.name) {
				return true
			}
		}
		return false
	}

	// A client with auth switched off sends no credential, and is marked
	// before its set is read.
	marked := off
	lacking := []map[string]any{}
	feature := ""
	for _, scheme := range schemes {
		if off {
			if !ownCarries(scheme) {
				lacking = append(lacking, scheme)
			}
			continue
		}

		if ownCarries(scheme) {
			marked = true
			continue
		}

		// The hmac feature writes the signature on each attempt, after this step.
		if "hmac" == scheme["kind"] {
			if true != core.FeatureOption(ctx, "hmac", "active") {
				marked = true
				lacking = append(lacking, scheme)
				if "" == feature {
					feature = "hmac"
				}
			}
			continue
		}

		marked = true
		at := placementOf(ctx, scheme, lone)
		cred := credential(ctx, scheme)
		if "" == cred {
			lacking = append(lacking, scheme)
			// A token is bought by the secrets feature where the caller holds none.
			if "" == feature && "secrets" == scheme["feature"] {
				feature = "secrets"
			}
		} else if "header" == at.where && "" != at.prefix {
			// A raw credential (empty prefix, e.g. an apiKey scheme) goes in as-is;
			// only a non-empty prefix (Bearer/Basic/OAuth) is space-joined.
			place(ctx, at.where, at.name, at.prefix+" "+cred)
		} else {
			place(ctx, at.where, at.name, cred)
		}
	}

	if marked {
		credentialMark(ctx, set, lacking, carried, feature)
	}
	return spec, nil
}
