import { TestBed } from '@angular/core/testing';
import { DateFormatterService } from './date-formatter.service';
import { provideDumbTranslocoForTests } from '../testing-utils/provide-dumb-transloco-for-tests';

describe('DateFormatterService', () => {
  let service: DateFormatterService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideDumbTranslocoForTests()] });
    service = TestBed.inject(DateFormatterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
