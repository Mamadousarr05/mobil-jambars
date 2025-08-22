import { InjectionToken } from '@angular/core';
export interface SdkConfig {
    APPLICATION_NAME: string;
    APPLICATION_API_KEY: string;
    API_ENDPOINT: string;
}
export declare const SDK_CONFIG: InjectionToken<SdkConfig>;
