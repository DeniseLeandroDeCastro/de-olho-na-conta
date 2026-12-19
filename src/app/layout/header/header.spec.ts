import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the header element', () => {
    const header = fixture.nativeElement.querySelector('header');

    expect(header).not.toBeNull();
  });

  it('should display the application logo', () => {
    const logo = fixture.nativeElement.querySelector('img');

    expect(logo).not.toBeNull();
    expect(logo.getAttribute('src')).toContain('images/de-olho-na-conta-logo.webp');
  });

  it('should provide an accessible description for the logo', () => {
    const logo = fixture.nativeElement.querySelector('img');

    expect(logo.getAttribute('alt')).toBe('De Olho na Conta');
  });
});
