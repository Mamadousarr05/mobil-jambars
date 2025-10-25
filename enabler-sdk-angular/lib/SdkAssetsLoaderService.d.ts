import * as i0 from "@angular/core";
export declare class SdkAssetsLoaderService {
    private platformId;
    private loaded;
    constructor(platformId: Object);
    private isBrowser;
    loadAssets(): void;
    unloadAssets(): void;
    private removeCss;
    private injectCss;
    static ɵfac: i0.ɵɵFactoryDeclaration<SdkAssetsLoaderService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<SdkAssetsLoaderService>;
}
