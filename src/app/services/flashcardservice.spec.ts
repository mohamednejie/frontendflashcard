import { TestBed } from '@angular/core/testing';

import { Flashcardservice } from './flashcardservice';

describe('Flashcardservice', () => {
  let service: Flashcardservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Flashcardservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
