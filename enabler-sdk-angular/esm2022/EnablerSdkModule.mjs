import { NgModule } from '@angular/core';
import { SDK_CONFIG } from './sdkConfig';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventUpdateComponent } from './lib/component/event-update/event-update.component';
import { EventService } from './lib/services/event.service';
import { EventPublicService } from './lib/services/event-public.service';
import * as i0 from "@angular/core";
export class EnablerSdkModule {
    static forRoot(config) {
        return {
            ngModule: EnablerSdkModule,
            providers: [
                { provide: SDK_CONFIG, useValue: config },
                EventService,
                EventPublicService
            ]
        };
    }
    static forChild(config) {
        return {
            ngModule: EnablerSdkModule,
            providers: [
                { provide: SDK_CONFIG, useValue: config },
                EventService,
                EventPublicService
            ]
        };
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EnablerSdkModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule });
    static ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "18.0.7", ngImport: i0, type: EnablerSdkModule, declarations: [EventUpdateComponent], imports: [CommonModule,
            FormsModule], exports: [EventUpdateComponent] });
    static ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EnablerSdkModule, imports: [CommonModule,
            FormsModule] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "18.0.7", ngImport: i0, type: EnablerSdkModule, decorators: [{
            type: NgModule,
            args: [{
                    declarations: [EventUpdateComponent],
                    imports: [
                        CommonModule,
                        FormsModule,
                    ],
                    exports: [EventUpdateComponent,],
                }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiRW5hYmxlclNka01vZHVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3Byb2plY3RzL2VuYWJsZXItc2RrLWFuZ3VsYXIvc3JjL0VuYWJsZXJTZGtNb2R1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFzQixRQUFRLEVBQXFCLE1BQU0sZUFBZSxDQUFDO0FBQ2hGLE9BQU8sRUFBQyxVQUFVLEVBQVksTUFBTSxhQUFhLENBQUM7QUFDbEQsT0FBTyxFQUFDLFlBQVksRUFBVSxNQUFNLGlCQUFpQixDQUFDO0FBQ3RELE9BQU8sRUFBQyxXQUFXLEVBQUMsTUFBTSxnQkFBZ0IsQ0FBQztBQUMzQyxPQUFPLEVBQUMsb0JBQW9CLEVBQUMsTUFBTSxxREFBcUQsQ0FBQztBQUN6RixPQUFPLEVBQUMsWUFBWSxFQUFDLE1BQU0sOEJBQThCLENBQUM7QUFDMUQsT0FBTyxFQUFDLGtCQUFrQixFQUFDLE1BQU0scUNBQXFDLENBQUM7O0FBVXZFLE1BQU0sT0FBTyxnQkFBZ0I7SUFFM0IsTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFpQjtRQUM5QixPQUFPO1lBQ0wsUUFBUSxFQUFFLGdCQUFnQjtZQUMxQixTQUFTLEVBQUU7Z0JBQ1QsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLFFBQVEsRUFBRSxNQUFNLEVBQUU7Z0JBQ3pDLFlBQVk7Z0JBQ1osa0JBQWtCO2FBQ25CO1NBQ0YsQ0FBQztJQUNKLENBQUM7SUFFRCxNQUFNLENBQUMsUUFBUSxDQUFDLE1BQWlCO1FBQy9CLE9BQU87WUFDTCxRQUFRLEVBQUUsZ0JBQWdCO1lBQzFCLFNBQVMsRUFBRTtnQkFDVCxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsUUFBUSxFQUFFLE1BQU0sRUFBRTtnQkFDekMsWUFBWTtnQkFDWixrQkFBa0I7YUFDbkI7U0FDRixDQUFDO0lBQ0osQ0FBQzt1R0F0QlUsZ0JBQWdCO3dHQUFoQixnQkFBZ0IsaUJBUFosb0JBQW9CLGFBRWpDLFlBQVk7WUFDWixXQUFXLGFBRUgsb0JBQW9CO3dHQUVuQixnQkFBZ0IsWUFMekIsWUFBWTtZQUNaLFdBQVc7OzJGQUlGLGdCQUFnQjtrQkFSNUIsUUFBUTttQkFBQztvQkFDUixZQUFZLEVBQUUsQ0FBQyxvQkFBb0IsQ0FBQztvQkFDcEMsT0FBTyxFQUFFO3dCQUNQLFlBQVk7d0JBQ1osV0FBVztxQkFDWjtvQkFDRCxPQUFPLEVBQUUsQ0FBQyxvQkFBb0IsRUFBRTtpQkFDakMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge01vZHVsZVdpdGhQcm92aWRlcnMsIE5nTW9kdWxlLCBPcHRpb25hbCwgU2tpcFNlbGZ9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQge1NES19DT05GSUcsIFNka0NvbmZpZ30gZnJvbSAnLi9zZGtDb25maWcnO1xyXG5pbXBvcnQge0NvbW1vbk1vZHVsZSwgTmdGb3JPZn0gZnJvbSAnQGFuZ3VsYXIvY29tbW9uJztcclxuaW1wb3J0IHtGb3Jtc01vZHVsZX0gZnJvbSAnQGFuZ3VsYXIvZm9ybXMnO1xyXG5pbXBvcnQge0V2ZW50VXBkYXRlQ29tcG9uZW50fSBmcm9tICcuL2xpYi9jb21wb25lbnQvZXZlbnQtdXBkYXRlL2V2ZW50LXVwZGF0ZS5jb21wb25lbnQnO1xyXG5pbXBvcnQge0V2ZW50U2VydmljZX0gZnJvbSAnLi9saWIvc2VydmljZXMvZXZlbnQuc2VydmljZSc7XHJcbmltcG9ydCB7RXZlbnRQdWJsaWNTZXJ2aWNlfSBmcm9tICcuL2xpYi9zZXJ2aWNlcy9ldmVudC1wdWJsaWMuc2VydmljZSc7XHJcblxyXG5ATmdNb2R1bGUoe1xyXG4gIGRlY2xhcmF0aW9uczogW0V2ZW50VXBkYXRlQ29tcG9uZW50XSxcclxuICBpbXBvcnRzOiBbXHJcbiAgICBDb21tb25Nb2R1bGUsXHJcbiAgICBGb3Jtc01vZHVsZSxcclxuICBdLFxyXG4gIGV4cG9ydHM6IFtFdmVudFVwZGF0ZUNvbXBvbmVudCxdLFxyXG59KVxyXG5leHBvcnQgY2xhc3MgRW5hYmxlclNka01vZHVsZSB7XHJcblxyXG4gIHN0YXRpYyBmb3JSb290KGNvbmZpZzogU2RrQ29uZmlnKTogTW9kdWxlV2l0aFByb3ZpZGVyczxFbmFibGVyU2RrTW9kdWxlPiB7XHJcbiAgICByZXR1cm4ge1xyXG4gICAgICBuZ01vZHVsZTogRW5hYmxlclNka01vZHVsZSxcclxuICAgICAgcHJvdmlkZXJzOiBbXHJcbiAgICAgICAgeyBwcm92aWRlOiBTREtfQ09ORklHLCB1c2VWYWx1ZTogY29uZmlnIH0sXHJcbiAgICAgICAgRXZlbnRTZXJ2aWNlLFxyXG4gICAgICAgIEV2ZW50UHVibGljU2VydmljZVxyXG4gICAgICBdXHJcbiAgICB9O1xyXG4gIH1cclxuXHJcbiAgc3RhdGljIGZvckNoaWxkKGNvbmZpZzogU2RrQ29uZmlnKTogTW9kdWxlV2l0aFByb3ZpZGVyczxFbmFibGVyU2RrTW9kdWxlPiB7XHJcbiAgICByZXR1cm4ge1xyXG4gICAgICBuZ01vZHVsZTogRW5hYmxlclNka01vZHVsZSxcclxuICAgICAgcHJvdmlkZXJzOiBbXHJcbiAgICAgICAgeyBwcm92aWRlOiBTREtfQ09ORklHLCB1c2VWYWx1ZTogY29uZmlnIH0sXHJcbiAgICAgICAgRXZlbnRTZXJ2aWNlLFxyXG4gICAgICAgIEV2ZW50UHVibGljU2VydmljZVxyXG4gICAgICBdXHJcbiAgICB9O1xyXG4gIH1cclxufVxyXG5cclxuXHJcbiJdfQ==