import { TestBed } from '@angular/core/testing';

import { FibreDataService } from './fibre-data.service';

describe('FibreDataService', () => {
  let service: FibreDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FibreDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
