import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import * as i0 from "@angular/core";
export declare class AiTranscriptorService {
    private http;
    private apiUrl;
    constructor(http: HttpClient);
    sendAudioForTranscription(audioBlob: Blob): Observable<any>;
    static ɵfac: i0.ɵɵFactoryDeclaration<AiTranscriptorService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<AiTranscriptorService>;
}
