import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { PropertyCompareComponent } from './property-compare';

describe('PropertyCompareComponent', () => {
  let component: PropertyCompareComponent;
  let fixture: ComponentFixture<PropertyCompareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyCompareComponent],
      providers: [
        provideHttpClient(),
        provideRouter([])
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyCompareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
