import { Context, Response } from '../types';
declare const DEFAULT_USER_AGENT = "Mozilla/5.0 (compatible; ElementdemoSDK/1.0)";
declare function getOnlyRefusal(ctx: Context, fullurl: string, fetchdef: Record<string, any>): import("../ElementdemoError").ElementdemoError | undefined;
declare function fetcher(ctx: Context, fullurl: string, fetchdef: Record<string, any>): Promise<Response | Error>;
export { fetcher, getOnlyRefusal, DEFAULT_USER_AGENT, };
