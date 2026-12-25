// Typed models for the Elementdemo SDK.
//
// GENERATED from the API model: main.kit.entity.<e>.fields{} and per-op
// params (op.<name>.points[].g.params[]). Field/param types come from the
// canonical type sentinels via @voxgig/sdkgen canonToType (source of truth:
// @voxgig/apidef VALID_CANON). Do not edit by hand.

export interface Element {
  block: string
  discovered?: number
  group?: number
  id: string
  mass: number
  name: string
  number: number
  period: number
  phase?: string
  series_id: string
  symbol: string
}

// What match() holds: a field of the record or a path parameter of a route.
export interface ElementMatch {
  block?: string
  discovered?: number
  group?: number
  id?: string
  mass?: number
  name?: string
  number?: number
  period?: number
  phase?: string
  series_id?: string
  symbol?: string
}

export interface ElementLoadMatch {
  id: string
}

export interface ElementListMatch {
  block?: string
  discovered?: number
  group?: number
  id?: string
  mass?: number
  name?: string
  number?: number
  period?: number
  phase?: string
  series_id?: string
  symbol?: string
}

export interface ElementCreateData {
  block: string
  discovered?: number
  group?: number
  id: string
  mass: number
  name: string
  number: number
  period: number
  phase?: string
  series_id: string
  symbol: string

  // Selects a custom action instead of the plain create:
  //   'ionize'
  // The remaining keys are that action's own payload.
  // A call may take ElementCreateAction in place of this.
  $action?: string
  [action: string]: any
}

// What a call that selects an action of create takes: what that action's own
// route requires, and not what the plain create does.
export type ElementCreateAction =
  | {
    $action: 'ionize'
    id: string
    charge?: any
    [key: string]: any
  }

export interface ElementUpdateData {
  id: string
  block?: string
  discovered?: number
  group?: number
  mass?: number
  name?: string
  number?: number
  period?: number
  phase?: string
  series_id?: string
  symbol?: string
}

export interface ElementRemoveMatch {
  id: string
}

export interface Group {
  cas: string
  id: string
  name?: string
  number: number
}

// What match() holds: a field of the record or a path parameter of a route.
export interface GroupMatch {
  cas?: string
  id?: string
  name?: string
  number?: number
}

export interface GroupLoadMatch {
  id: string
}

export interface GroupListMatch {
  cas?: string
  id?: string
  name?: string
  number?: number
}

export interface Isotope {
  abundance?: number
  element_id: string
  halflife?: string
  id: string
  mass: number
  mass_number: number
  mode?: string
  name: string
  product?: string
  stable: boolean
}

// What match() holds: a field of the record or a path parameter of a route.
export interface IsotopeMatch {
  abundance?: number
  element_id?: string
  halflife?: string
  id?: string
  mass?: number
  mass_number?: number
  mode?: string
  name?: string
  product?: string
  stable?: boolean
}

export interface IsotopeLoadMatch {
  element_id: string
  id: string
}

export interface IsotopeListMatch {
  element_id: string
}

export interface IsotopeCreateData {
  element_id: string
  abundance?: number
  halflife?: string
  id: string
  mass: number
  mass_number: number
  mode?: string
  name: string
  product?: string
  stable: boolean

  // Selects a custom action instead of the plain create:
  //   'decay'
  // The remaining keys are that action's own payload.
  // A call may take IsotopeCreateAction in place of this.
  $action?: string
  [action: string]: any
}

// What a call that selects an action of create takes: what that action's own
// route requires, and not what the plain create does.
export type IsotopeCreateAction =
  | {
    $action: 'decay'
    element_id: string
    id: string
    steps?: any
    [key: string]: any
  }

export interface IsotopeUpdateData {
  element_id: string
  id: string
  abundance?: number
  halflife?: string
  mass?: number
  mass_number?: number
  mode?: string
  name?: string
  product?: string
  stable?: boolean
}

export interface IsotopeRemoveMatch {
  element_id: string
  id: string
}

export interface Series {
  color: string
  description: string
  id: string
  name: string
}

// What match() holds: a field of the record or a path parameter of a route.
export interface SeriesMatch {
  color?: string
  description?: string
  id?: string
  name?: string
}

export interface SeriesLoadMatch {
  id: string
}

export interface SeriesListMatch {
  color?: string
  description?: string
  id?: string
  name?: string
}

