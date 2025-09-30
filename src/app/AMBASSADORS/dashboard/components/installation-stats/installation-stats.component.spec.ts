import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InstallationStatsComponent } from './installation-stats.component';

describe('InstallationStatsComponent', () => {
  let component: InstallationStatsComponent;
  let fixture: ComponentFixture<InstallationStatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InstallationStatsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstallationStatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});