// Package codec holds the body codecs this model's points use; this index
// is generated per model.
package codec

import "github.com/voxgig-sdk/voxgig-elementdemo-sdk/go/core"

var CODEC = core.Codec{
}

var MultipartBoundary func(ctx *core.Context) string
