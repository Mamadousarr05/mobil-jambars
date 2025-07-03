import { Inject, Injectable } from '@angular/core';
import { SDK_CONFIG } from '../../sdkConfig';
import { HttpHeaders } from '@angular/common/http';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common/http";
export class EventService {
    config;
    http;
    apiUrl = '';
    client_key = '';
    constructor(config, http) {
        this.config = config;
        this.http = http;
        this.apiUrl = config.API_ENDPOINT + '/events';
        this.client_key = config.APPLICATION_API_KEY;
    }
    addEvent(body, files) {
        const headers = new HttpHeaders({
            'X-CLIENT-KEY': this.client_key,
        });
        const formData = new FormData();
        formData.append('body', new Blob([JSON.stringify(body)], { type: 'application/json' }));
        files.forEach((file) => {
            formData.append('attachments', file);
        });
        return this.http.post(this.apiUrl, formData, { headers: headers });
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EventService, deps: [{ token: SDK_CONFIG }, { token: i1.HttpClient }], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EventService });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EventService, decorators: [{
            type: Injectable
        }], ctorParameters: () => [{ type: undefined, decorators: [{
                    type: Inject,
                    args: [SDK_CONFIG]
                }] }, { type: i1.HttpClient }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXZlbnQuc2VydmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3Byb2plY3RzL2VuYWJsZXItc2RrLWFuZ3VsYXIvc3JjL2xpYi9zZXJ2aWNlcy9ldmVudC5zZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBQyxNQUFNLEVBQUUsVUFBVSxFQUFDLE1BQU0sZUFBZSxDQUFDO0FBQ2pELE9BQU8sRUFBQyxVQUFVLEVBQVksTUFBTSxpQkFBaUIsQ0FBQztBQUN0RCxPQUFPLEVBQWEsV0FBVyxFQUFDLE1BQU0sc0JBQXNCLENBQUM7OztBQU03RCxNQUFNLE9BQU8sWUFBWTtJQUlpQjtJQUNwQjtJQUpaLE1BQU0sR0FBSSxFQUFFLENBQUM7SUFDYixVQUFVLEdBQUksRUFBRSxDQUFDO0lBRXpCLFlBQXdDLE1BQWlCLEVBQ3JDLElBQWdCO1FBREksV0FBTSxHQUFOLE1BQU0sQ0FBVztRQUNyQyxTQUFJLEdBQUosSUFBSSxDQUFZO1FBQ2xDLElBQUksQ0FBQyxNQUFNLEdBQUcsTUFBTSxDQUFDLFlBQVksR0FBRyxTQUFTLENBQUM7UUFDOUMsSUFBSSxDQUFDLFVBQVUsR0FBRyxNQUFNLENBQUMsbUJBQW1CLENBQUM7SUFDL0MsQ0FBQztJQUVELFFBQVEsQ0FBQyxJQUFTLEVBQUUsS0FBVTtRQUM1QixNQUFNLE9BQU8sR0FBRyxJQUFJLFdBQVcsQ0FBQztZQUM5QixjQUFjLEVBQUUsSUFBSSxDQUFDLFVBQVU7U0FDaEMsQ0FBQyxDQUFDO1FBQ0gsTUFBTSxRQUFRLEdBQUcsSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUNoQyxRQUFRLENBQUMsTUFBTSxDQUFDLE1BQU0sRUFBRSxJQUFJLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxrQkFBa0IsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUN4RixLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsSUFBUyxFQUFFLEVBQUU7WUFDMUIsUUFBUSxDQUFDLE1BQU0sQ0FBQyxhQUFhLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFDdkMsQ0FBQyxDQUFDLENBQUM7UUFDSCxPQUFPLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFNLEVBQUcsUUFBUSxFQUFFLEVBQUMsT0FBTyxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUM7SUFDcEUsQ0FBQzt1R0FwQlUsWUFBWSxrQkFJSCxVQUFVOzJHQUpuQixZQUFZOzsyRkFBWixZQUFZO2tCQUR4QixVQUFVOzswQkFLSSxNQUFNOzJCQUFDLFVBQVUiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge0luamVjdCwgSW5qZWN0YWJsZX0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7U0RLX0NPTkZJRywgU2RrQ29uZmlnfSBmcm9tICcuLi8uLi9zZGtDb25maWcnO1xyXG5pbXBvcnQge0h0dHBDbGllbnQsIEh0dHBIZWFkZXJzfSBmcm9tICdAYW5ndWxhci9jb21tb24vaHR0cCc7XHJcbmltcG9ydCB7QXBpUmVzcG9uc2V9IGZyb20gJy4uL21vZGVsL2FwaS1yZXNwb25zZSc7XHJcbmltcG9ydCB7bWFwLCBPYnNlcnZhYmxlfSBmcm9tICdyeGpzJztcclxuaW1wb3J0IHtjcmVhdGVSZXF1ZXN0T3B0aW9ufSBmcm9tICcuL3JlcXVlc3QtdXRpbC5zZXJ2aWNlJztcclxuXHJcbkBJbmplY3RhYmxlKClcclxuZXhwb3J0IGNsYXNzIEV2ZW50U2VydmljZSB7XHJcbiAgcHJpdmF0ZSBhcGlVcmwgPSAgJyc7XHJcbiAgcHJpdmF0ZSBjbGllbnRfa2V5ID0gICcnO1xyXG5cclxuICBjb25zdHJ1Y3RvcihASW5qZWN0KFNES19DT05GSUcpIHByaXZhdGUgY29uZmlnOiBTZGtDb25maWcsXHJcbiAgICAgICAgICAgICAgcHJpdmF0ZSBodHRwOiBIdHRwQ2xpZW50KSB7XHJcbiAgICB0aGlzLmFwaVVybCA9IGNvbmZpZy5BUElfRU5EUE9JTlQgKyAnL2V2ZW50cyc7XHJcbiAgICB0aGlzLmNsaWVudF9rZXkgPSBjb25maWcuQVBQTElDQVRJT05fQVBJX0tFWTtcclxuICB9XHJcblxyXG4gIGFkZEV2ZW50KGJvZHk6IGFueSwgZmlsZXM6IGFueSk6IGFueSB7XHJcbiAgICBjb25zdCBoZWFkZXJzID0gbmV3IEh0dHBIZWFkZXJzKHtcclxuICAgICAgJ1gtQ0xJRU5ULUtFWSc6IHRoaXMuY2xpZW50X2tleSxcclxuICAgIH0pO1xyXG4gICAgY29uc3QgZm9ybURhdGEgPSBuZXcgRm9ybURhdGEoKTtcclxuICAgIGZvcm1EYXRhLmFwcGVuZCgnYm9keScsIG5ldyBCbG9iKFtKU09OLnN0cmluZ2lmeShib2R5KV0sIHsgdHlwZTogJ2FwcGxpY2F0aW9uL2pzb24nIH0pKTtcclxuICAgIGZpbGVzLmZvckVhY2goKGZpbGU6IGFueSkgPT4ge1xyXG4gICAgICBmb3JtRGF0YS5hcHBlbmQoJ2F0dGFjaG1lbnRzJywgZmlsZSk7XHJcbiAgICB9KTtcclxuICAgIHJldHVybiB0aGlzLmh0dHAucG9zdCh0aGlzLmFwaVVybCAsIGZvcm1EYXRhLCB7aGVhZGVyczogaGVhZGVyc30pO1xyXG4gIH1cclxuXHJcbn1cclxuIl19