import { SdkConfig } from '../../sdkConfig';
import { HttpClient } from '@angular/common/http';
import * as i0 from "@angular/core";
export declare class EventService {
    private config;
    private http;
    private apiUrl;
    private client_key;
    constructor(config: SdkConfig, http: HttpClient);
    addEvent(body: any, files: any): any;
    static ɵfac: i0.ɵɵFactoryDeclaration<EventService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<EventService>;
}
