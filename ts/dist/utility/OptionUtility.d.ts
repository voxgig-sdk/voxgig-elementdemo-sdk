import { Context, OptionEntry } from '../types';
import { OPTION } from '../Schema';
type Slot = {
    slot: number;
    path?: string;
    active?: boolean;
    default?: any;
    derive?: (options: any) => any;
};
declare const DERIVED: {
    featureorder: {
        slot: number;
    };
    testmode: {
        slot: number;
    };
    set: {
        slot: number;
    };
    allowmethod: {
        slot: number;
        derive: (options: any) => Set<string>;
    };
    allowop: {
        slot: number;
        derive: (options: any) => Set<string>;
    };
};
declare function option(ctx: Context, entry: Slot | undefined): any;
declare function configOption(ctx: Context, entry: OptionEntry): any;
declare function optionAt(ctx: Context, path: string): any;
declare function featureOption(ctx: Context, name: string, key: string): any;
declare function featurePath(name: string, key: string): string;
declare function secretsActive(ctx: Context): boolean;
declare function featureOptions(ctx: Context, name: string): Record<string, any>;
declare function makeOptionTable(opts: Record<string, any>, derived: {
    featureorder: string[];
    testmode: boolean;
    set: any;
    allowmethod: Set<string>;
    allowop: Set<string>;
}): any[];
declare function refusedOption(opts: Record<string, any>): {
    code: string;
    at: string;
    text: string;
} | undefined;
declare function kindOf(val: any): string;
declare function isMap(val: any): boolean;
declare function authSet(ctx: Context): any;
declare function declaredSet(ctx: Context): any;
declare function heldOption(ctx: Context, id: string | undefined): any;
declare function slotId(scheme: any, slot?: string): string | undefined;
declare function authScheme(ctx: Context): any;
declare function declaredScheme(ctx: Context): any;
declare function slotOption(ctx: Context, scheme: any, slot?: string): any;
declare function allowSet(list: any): Set<string>;
declare function allows(set: Set<string> | undefined, item: any): boolean;
export { DERIVED, OPTION, allowSet, allows, authScheme, authSet, configOption, declaredScheme, declaredSet, featureOption, featureOptions, featurePath, heldOption, isMap, kindOf, makeOptionTable, option, optionAt, refusedOption, secretsActive, slotId, slotOption, };
