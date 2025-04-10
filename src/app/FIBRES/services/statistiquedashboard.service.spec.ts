import { TestBed } from '@angular/core/testing';

import { StatistiquedashboardService } from './statistiquedashboard.service';

describe('StatistiquedashboardService', () => {
  let service: StatistiquedashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StatistiquedashboardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
