import type { OptionEntry } from './types';
declare const OPTSPEC: {
    access: {
        token: string;
    };
    allow: {
        method: string[];
        op: string[];
    };
    auth: {
        active: boolean;
        name: string;
        prefix: string;
        scheme: string;
    };
    base: string;
    clean: {
        active: boolean;
        hint: string;
        keys: string[];
        mask: string;
        min: string;
        values: string[];
    };
    client: {
        id: string;
        scope: string;
        secret: string;
    };
    extend: (string | {
        min: number;
    })[];
    headers: {
        "`$CHILD`": string;
    };
    limit: {
        buffer: (string | {
            min: number;
        })[];
    };
    params: {
        "`$CHILD`": (string | {
            min: number;
        })[];
    };
    path: {
        prefix: string;
        suffix: string;
    };
    refresh: string;
    server: {
        name: (string | {
            min: number;
        })[];
        variable: {
            "`$CHILD`": string;
        };
    };
    system: {
        fetch: string;
        nonce: (string | {
            min: number;
        })[];
        now: (string | {
            min: number;
        })[];
    };
    test: {
        active: boolean;
    };
    tls: {
        ca: string;
        fingerprint: string;
    };
    utility: {};
    feature: {
        "`$CHILD`": {
            "`$OPEN`": boolean;
            active: (string | {
                min: number;
            })[];
        };
        debug: (string | {
            min: number;
            active?: undefined;
            max?: undefined;
            redact?: undefined;
            trace?: undefined;
            now?: undefined;
            sink?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            max: (string | {
                min: number;
            })[];
            redact: (string | {
                min: number;
            })[];
            trace: (string | {
                min: number;
            })[];
            now: (string | {
                min: number;
            })[];
            sink: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        elementcard: (string | {
            min: number;
            active?: undefined;
            print?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            print: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        idempotency: (string | {
            min: number;
            active?: undefined;
            header?: undefined;
            methods?: undefined;
            ops?: undefined;
            keygen?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            header: (string | string[] | {
                min: number;
            })[];
            methods: (string | {
                min: number;
            })[];
            ops: (string | {
                min: number;
            })[];
            keygen: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        metrics: (string | {
            min: number;
            active?: undefined;
            now?: undefined;
            sink?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            now: (string | {
                min: number;
            })[];
            sink: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        paging: (string | {
            min: number;
            active?: undefined;
            variable?: undefined;
            param?: undefined;
            next?: undefined;
            start?: undefined;
            limit?: undefined;
            ops?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            variable: (string | {
                min: number;
                after?: undefined;
                first?: undefined;
            } | {
                after: (string | string[] | {
                    min: number;
                })[];
                first: (string | string[] | {
                    min: number;
                })[];
                min?: undefined;
            })[];
            param: (string | {
                min: number;
                cursor?: undefined;
                limit?: undefined;
                page?: undefined;
            } | {
                cursor: (string | string[] | {
                    min: number;
                })[];
                limit: (string | string[] | {
                    min: number;
                })[];
                page: (string | string[] | {
                    min: number;
                })[];
                min?: undefined;
            })[];
            next: (string | string[] | {
                min: number;
            })[];
            start: (string | {
                min: number;
            })[];
            limit: (string | {
                min: number;
            })[];
            ops: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        ratelimit: (string | {
            min: number;
            active?: undefined;
            rate?: undefined;
            burst?: undefined;
            now?: undefined;
            sleep?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            rate: (string | {
                min: number;
            })[];
            burst: (string | {
                min: number;
            })[];
            now: (string | {
                min: number;
            })[];
            sleep: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        retry: (string | {
            min: number;
            active?: undefined;
            factor?: undefined;
            delay?: undefined;
            count?: undefined;
            statuses?: undefined;
            jitter?: undefined;
            sleep?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            factor: (string | {
                min: number;
            })[];
            delay: (string | {
                min: number;
                max?: undefined;
            } | {
                max: (string | {
                    min: number;
                })[];
                min: (string | {
                    min: number;
                })[];
            })[];
            count: (string | {
                min: number;
            })[];
            statuses: (string | {
                min: number;
            })[];
            jitter: (string | {
                min: number;
            })[];
            sleep: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        secrets: (string | {
            min: number;
            active?: undefined;
            cache?: undefined;
            exchange?: undefined;
            name?: undefined;
            providers?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            cache: (string | {
                min: number;
            })[];
            exchange: (string | {
                min: number;
                active?: undefined;
                grant?: undefined;
                method?: undefined;
                path?: undefined;
                redirect?: undefined;
                request?: undefined;
                response?: undefined;
                retries?: undefined;
                statuses?: undefined;
                url?: undefined;
            } | {
                active: (string | {
                    min: number;
                })[];
                grant: (string | string[] | {
                    min: number;
                })[];
                method: (string | string[] | {
                    min: number;
                })[];
                path: (string | string[] | {
                    min: number;
                })[];
                redirect: (string | string[] | {
                    min: number;
                })[];
                request: (string | string[] | {
                    min: number;
                })[];
                response: (string | string[] | {
                    min: number;
                })[];
                retries: (string | {
                    min: number;
                })[];
                statuses: (string | {
                    min: number;
                })[];
                url: (string | string[] | {
                    min: number;
                })[];
                min?: undefined;
            })[];
            name: (string | string[] | {
                min: number;
            })[];
            providers: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
        test: (string | {
            min: number;
            active?: undefined;
            binary?: undefined;
            entity?: undefined;
            net?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            binary: (string | {
                min: number;
            })[];
            entity: (string | {
                min: number;
            })[];
            net: (string | {
                min: number;
                body?: undefined;
                error?: undefined;
                fail?: undefined;
                latency?: undefined;
                offline?: undefined;
                sleep?: undefined;
            } | {
                body: (string | {
                    min: number;
                })[];
                error: (string | {
                    min: number;
                    times?: undefined;
                } | {
                    times: (string | {
                        min: number;
                    })[];
                    min?: undefined;
                })[];
                fail: (string | {
                    min: number;
                    status?: undefined;
                    times?: undefined;
                } | {
                    status: (string | {
                        min: number;
                    })[];
                    times: (string | {
                        min: number;
                    })[];
                    min?: undefined;
                })[];
                latency: (string | {
                    min: number;
                    max?: undefined;
                } | {
                    max: (string | {
                        min: number;
                    })[];
                    min: (string | {
                        min: number;
                    })[];
                })[];
                offline: (string | {
                    min: number;
                })[];
                sleep: (string | {
                    min: number;
                })[];
                min?: undefined;
            })[];
            min?: undefined;
        })[];
        timeout: (string | {
            min: number;
            active?: undefined;
            ms?: undefined;
            timer?: undefined;
            now?: undefined;
        } | {
            active: (string | {
                min: number;
            })[];
            ms: (string | {
                min: number;
            })[];
            timer: (string | {
                min: number;
                clear?: undefined;
                set?: undefined;
            } | {
                clear: (string | {
                    min: number;
                })[];
                set: (string | {
                    min: number;
                })[];
                min?: undefined;
            })[];
            now: (string | {
                min: number;
            })[];
            min?: undefined;
        })[];
    };
};
declare const ENTITYSPEC: {};
declare const OPTION: Record<string, OptionEntry>;
export { OPTSPEC, ENTITYSPEC, OPTION, };
