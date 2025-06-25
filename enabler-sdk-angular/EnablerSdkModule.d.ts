import { ModuleWithProviders } from '@angular/core';
import { SdkConfig } from './sdkConfig';
import * as i0 from "@angular/core";
import * as i1 from "./lib/component/event-update/event-update.component";
import * as i2 from "@angular/common";
import * as i3 from "@angular/forms";
export declare class EnablerSdkModule {
    constructor(parentModule: EnablerSdkModule);
    static forRoot(config: SdkConfig): ModuleWithProviders<EnablerSdkModule>;
    static forChild(config: SdkConfig): ModuleWithProviders<EnablerSdkModule>;
    static ɵfac: i0.ɵɵFactoryDeclaration<EnablerSdkModule, [{ optional: true; skipSelf: true; }]>;
    static ɵmod: i0.ɵɵNgModuleDeclaration<EnablerSdkModule, [typeof i1.EventUpdateComponent], [typeof i2.CommonModule, typeof i3.FormsModule], [typeof i1.EventUpdateComponent]>;
    static ɵinj: i0.ɵɵInjectorDeclaration<EnablerSdkModule>;
}
