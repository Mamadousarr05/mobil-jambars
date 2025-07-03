import { Inject, Injectable } from '@angular/core';
import { SDK_CONFIG } from '../../sdkConfig';
import { map } from 'rxjs';
import { createRequestOption } from './request-util.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common/http";
export class EventPublicService {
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
    findEventById(id) {
        return this.http.get(this.apiUrl + '/' + id);
    }
    findAllEvents(req) {
        const options = createRequestOption(req);
        return this.http.get(this.apiUrl, { params: options, observe: 'response' }).pipe(map(response => response.body));
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EventPublicService, deps: [{ token: SDK_CONFIG }, { token: i1.HttpClient }], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EventPublicService });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EventPublicService, decorators: [{
            type: Injectable
        }], ctorParameters: () => [{ type: undefined, decorators: [{
                    type: Inject,
                    args: [SDK_CONFIG]
                }] }, { type: i1.HttpClient }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXZlbnQtcHVibGljLnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9wcm9qZWN0cy9lbmFibGVyLXNkay1hbmd1bGFyL3NyYy9saWIvc2VydmljZXMvZXZlbnQtcHVibGljLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFDLE1BQU0sRUFBRSxVQUFVLEVBQUMsTUFBTSxlQUFlLENBQUM7QUFDakQsT0FBTyxFQUFDLFVBQVUsRUFBWSxNQUFNLGlCQUFpQixDQUFDO0FBR3RELE9BQU8sRUFBQyxHQUFHLEVBQWEsTUFBTSxNQUFNLENBQUM7QUFDckMsT0FBTyxFQUFDLG1CQUFtQixFQUFDLE1BQU0sd0JBQXdCLENBQUM7OztBQUczRCxNQUFNLE9BQU8sa0JBQWtCO0lBSVc7SUFDcEI7SUFKWixNQUFNLEdBQUksRUFBRSxDQUFDO0lBQ2IsVUFBVSxHQUFJLEVBQUUsQ0FBQztJQUV6QixZQUF3QyxNQUFpQixFQUNyQyxJQUFnQjtRQURJLFdBQU0sR0FBTixNQUFNLENBQVc7UUFDckMsU0FBSSxHQUFKLElBQUksQ0FBWTtRQUNsQyxJQUFJLENBQUMsTUFBTSxHQUFHLE1BQU0sQ0FBQyxZQUFZLEdBQUcsU0FBUyxDQUFDO1FBQzlDLElBQUksQ0FBQyxVQUFVLEdBQUcsTUFBTSxDQUFDLG1CQUFtQixDQUFDO0lBQy9DLENBQUM7SUFHRCxhQUFhLENBQUMsRUFBTztRQUNuQixPQUFPLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFjLElBQUksQ0FBQyxNQUFNLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxDQUFDO0lBQzVELENBQUM7SUFFRCxhQUFhLENBQUMsR0FBUztRQUNyQixNQUFNLE9BQU8sR0FBRyxtQkFBbUIsQ0FBQyxHQUFHLENBQUMsQ0FBQztRQUN6QyxPQUFPLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFjLElBQUksQ0FBQyxNQUFNLEVBQUUsRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxRQUFRLENBQUMsSUFBSyxDQUFDLENBQUMsQ0FBQztJQUNqSSxDQUFDO3VHQWxCVSxrQkFBa0Isa0JBSVQsVUFBVTsyR0FKbkIsa0JBQWtCOzsyRkFBbEIsa0JBQWtCO2tCQUQ5QixVQUFVOzswQkFLSSxNQUFNOzJCQUFDLFVBQVUiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge0luamVjdCwgSW5qZWN0YWJsZX0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7U0RLX0NPTkZJRywgU2RrQ29uZmlnfSBmcm9tICcuLi8uLi9zZGtDb25maWcnO1xyXG5pbXBvcnQge0h0dHBDbGllbnQsIEh0dHBIZWFkZXJzfSBmcm9tICdAYW5ndWxhci9jb21tb24vaHR0cCc7XHJcbmltcG9ydCB7QXBpUmVzcG9uc2V9IGZyb20gJy4uL21vZGVsL2FwaS1yZXNwb25zZSc7XHJcbmltcG9ydCB7bWFwLCBPYnNlcnZhYmxlfSBmcm9tICdyeGpzJztcclxuaW1wb3J0IHtjcmVhdGVSZXF1ZXN0T3B0aW9ufSBmcm9tICcuL3JlcXVlc3QtdXRpbC5zZXJ2aWNlJztcclxuXHJcbkBJbmplY3RhYmxlKClcclxuZXhwb3J0IGNsYXNzIEV2ZW50UHVibGljU2VydmljZSB7XHJcbiAgcHJpdmF0ZSBhcGlVcmwgPSAgJyc7XHJcbiAgcHJpdmF0ZSBjbGllbnRfa2V5ID0gICcnO1xyXG5cclxuICBjb25zdHJ1Y3RvcihASW5qZWN0KFNES19DT05GSUcpIHByaXZhdGUgY29uZmlnOiBTZGtDb25maWcsXHJcbiAgICAgICAgICAgICAgcHJpdmF0ZSBodHRwOiBIdHRwQ2xpZW50KSB7XHJcbiAgICB0aGlzLmFwaVVybCA9IGNvbmZpZy5BUElfRU5EUE9JTlQgKyAnL2V2ZW50cyc7XHJcbiAgICB0aGlzLmNsaWVudF9rZXkgPSBjb25maWcuQVBQTElDQVRJT05fQVBJX0tFWTtcclxuICB9XHJcblxyXG5cclxuICBmaW5kRXZlbnRCeUlkKGlkOiBhbnkpOiBPYnNlcnZhYmxlPEFwaVJlc3BvbnNlPiB7XHJcbiAgICByZXR1cm4gdGhpcy5odHRwLmdldDxBcGlSZXNwb25zZT4odGhpcy5hcGlVcmwgKyAnLycgKyBpZCk7XHJcbiAgfVxyXG5cclxuICBmaW5kQWxsRXZlbnRzKHJlcT86IGFueSApIDogT2JzZXJ2YWJsZTxBcGlSZXNwb25zZT4ge1xyXG4gICAgY29uc3Qgb3B0aW9ucyA9IGNyZWF0ZVJlcXVlc3RPcHRpb24ocmVxKTtcclxuICAgIHJldHVybiB0aGlzLmh0dHAuZ2V0PEFwaVJlc3BvbnNlPih0aGlzLmFwaVVybCwgeyBwYXJhbXM6IG9wdGlvbnMsIG9ic2VydmU6ICdyZXNwb25zZScgfSkucGlwZShtYXAocmVzcG9uc2UgPT4gcmVzcG9uc2UuYm9keSEpKTtcclxuICB9XHJcbn1cclxuIl19