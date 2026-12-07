import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  HostListener,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
  state,
} from '@angular/animations';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-privatelimited',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './privatelimited.component.html',
  styleUrl: './privatelimited.component.scss',
  animations: [
    trigger('pageLoad', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('800ms cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1 })),
      ]),
    ]),
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(60px)' }),
        animate(
          '800ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
    trigger('fadeInDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-60px)' }),
        animate(
          '800ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
    trigger('fadeInLeft', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-80px)' }),
        animate(
          '900ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }),
        ),
      ]),
    ]),
    trigger('fadeInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(80px)' }),
        animate(
          '900ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }),
        ),
      ]),
    ]),
    trigger('scaleIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate(
          '600ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          style({ opacity: 1, transform: 'scale(1)' }),
        ),
      ]),
    ]),
    trigger('zoomIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.5)' }),
        animate(
          '700ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'scale(1)' }),
        ),
      ]),
    ]),
    trigger('slideInLeft', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-100px)' }),
        animate(
          '1000ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }),
        ),
      ]),
    ]),
    trigger('slideInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(100px)' }),
        animate(
          '1000ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }),
        ),
      ]),
    ]),
    trigger('rotateIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'rotate(-180deg) scale(0.5)' }),
        animate(
          '800ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          style({ opacity: 1, transform: 'rotate(0) scale(1)' }),
        ),
      ]),
    ]),
    trigger('cardStagger', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateY(50px) scale(0.9)' }),
            stagger('150ms', [
              animate(
                '700ms cubic-bezier(0.16, 1, 0.3, 1)',
                style({ opacity: 1, transform: 'translateY(0) scale(1)' }),
              ),
            ]),
          ],
          { optional: true },
        ),
      ]),
    ]),
    trigger('listStagger', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateX(-30px)' }),
            stagger('120ms', [
              animate(
                '600ms cubic-bezier(0.16, 1, 0.3, 1)',
                style({ opacity: 1, transform: 'translateX(0)' }),
              ),
            ]),
          ],
          { optional: true },
        ),
      ]),
    ]),
    trigger('sliderAnimation', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateX(100px)' }),
            animate(
              '800ms cubic-bezier(0.16, 1, 0.3, 1)',
              style({ opacity: 1, transform: 'translateX(0)' }),
            ),
          ],
          { optional: true },
        ),
      ]),
    ]),
    trigger('numberCount', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.5) rotate(-10deg)' }),
        animate(
          '1000ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          style({ opacity: 1, transform: 'scale(1) rotate(0)' }),
        ),
      ]),
    ]),
    trigger('pulse', [
      state('inactive', style({ transform: 'scale(1)' })),
      state('active', style({ transform: 'scale(1.05)' })),
      transition('inactive => active', animate('300ms ease-in')),
      transition('active => inactive', animate('300ms ease-out')),
    ]),
    // Welcome Popup Animation
    trigger('popupAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.7) translateY(30px)' }),
        animate(
          '700ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          style({ opacity: 1, transform: 'scale(1) translateY(0)' }),
        ),
      ]),
      transition(':leave', [
        animate(
          '400ms cubic-bezier(0.55, 0, 0.55, 0.2)',
          style({ opacity: 0, transform: 'scale(0.8) translateY(-20px)' }),
        ),
      ]),
    ]),
  ],
})
export class PrivatelimitedComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private destroy$ = new Subject<void>();

  isVisible = false;
  scrolledSections: { [key: string]: boolean } = {};
  currentSlide = 0;
  scrollPosition = 0;
  isScrollingUp = false;

  // Bubble & Popup Variables
  bubbles: any[] = [];
  showWelcomePopup = false;
  popupParticles: any[] = [];
  private popupAutoCloseTimer: any;

  welcomeFeatures = [
    '1000+ Companies Registered',
    'Expert Consultation',
    '24/7 Support Available',
  ];

  heroData = {
    title: 'Private Limited',
    subtitle:
      'A Private Limited Company (Pvt. Ltd.) is one of the most preferred business structures for startups and growing enterprises in India. It offers limited liability protection, legal credibility, and ease of fundraising.',
    buttonText: 'Get in Touch',
    backgroundImage:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&h=1080&fit=crop',
  };

  whyChooseFeatures = [
    {
      title: 'Limited Liability Protection',
      description:
        'The personal assets of shareholders remain safe from business liabilities.',
    },
    {
      title: 'Separate Legal Entity',
      description:
        'The company is distinct from its owners, ensuring business continuity.',
    },
    {
      title: 'Easy Fundraising',
      description:
        'Attract investors with ease, as Pvt. Ltd. companies are a trusted business structure.',
    },
    {
      title: 'Tax Benefits',
      description:
        'Enjoy tax advantages under various government schemes and exemptions.',
    },
  ];

  requirements = [
    {
      icon: 'bi-people',
      text: 'Minimum 2 Directors & Shareholders (Maximum 15 Directors & 200 Shareholders)',
    },
    {
      icon: 'bi-geo-alt',
      text: 'Registered Office Address',
    },
    {
      icon: 'bi-tag',
      text: 'Unique Company Name',
    },
    {
      icon: 'bi-wallet',
      text: 'Capital Contribution Details',
    },
    {
      icon: 'bi-file-earmark-text',
      text: 'Documents Required: PAN & Aadhaar of directors, Address proof, MOA & AOA',
    },
  ];

  registrationSteps = [
    {
      number: '01',
      title: 'Digital Signature Certificate (DSC)',
      description: 'Obtain DSC for directors to sign documents digitally.',
    },
    {
      number: '02',
      title: 'Director Identification Number (DIN)',
      description: 'Apply for a unique DIN for each director.',
    },
    {
      number: '03',
      title: 'Name Approval',
      description: 'Choose and register a unique name for your company.',
    },
    {
      number: '04',
      title: 'Drafting of MOA & AOA',
      description:
        'Prepare the Memorandum of Association (MOA) & Articles of Association (AOA).',
    },
    {
      number: '05',
      title: 'Company Incorporation Application',
      description:
        'File the incorporation application with the Ministry of Corporate Affairs (MCA).',
    },
    {
      number: '06',
      title: 'Get Certificate of Incorporation',
      description:
        'Receive the Certificate of Incorporation along with PAN & TAN.',
    },
    {
      number: '07',
      title: 'Open a Bank Account',
      description:
        'Use the certificate to open a current account for business transactions.',
    },
  ];

  ourServices = [
    {
      icon: 'bi-chat-dots-fill',
      title: 'Post-Incorporation Advisory',
      description: 'Expert guidance after company registration',
    },
    {
      icon: 'bi-file-earmark-check-fill',
      title: 'Seamless Documentation & Filing',
      description: 'Hassle-free paperwork and submissions',
    },
    {
      icon: 'bi-patch-check-fill',
      title: 'End-to-End Compliance Support',
      description: 'Complete regulatory compliance assistance',
    },
    {
      icon: 'bi-people-fill',
      title: 'Expert Consultation',
      description: 'Professional advice from industry experts',
    },
  ];

  similarServices = [
    {
      title: 'Registration of Firms (ROF)',
      image:
        'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&h=400&fit=crop',
      link: '/partnership-firm',
    },
    {
      title: 'Section 8 Company (NGO) Registration',
      image:
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop',
      link: '/section8-company',
    },
    {
      title: 'One Person Company (OPC) Registration',
      image:
        'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&h=400&fit=crop',
      link: '/opc-registration',
    },
  ];

  @HostListener('window:scroll', ['$event'])
  onScroll(event: Event): void {
    const currentScroll = window.pageYOffset;
    this.isScrollingUp = currentScroll < this.scrollPosition;
    this.scrollPosition = currentScroll;
  }

  ngOnInit(): void {
    this.isVisible = true;
    this.startAutoSlide();
     this.isVisible = true;
  // Duplicate services for seamless marquee loop (3 baar)
  this.duplicatedServices = [
    ...this.similarServices,
    ...this.similarServices,
    ...this.similarServices,
  ];
  }

  ngAfterViewInit(): void {
    this.setupScrollObserver();
  }

  setupScrollObserver(): void {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.getAttribute('data-section');
            if (sectionId && !this.scrolledSections[sectionId]) {
              this.scrolledSections[sectionId] = true;
            }
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px',
      },
    );

    setTimeout(() => {
      document
        .querySelectorAll('[data-section]')
        .forEach((section) => observer.observe(section));
    }, 100);
  }

  startAutoSlide(): void {
    setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.similarServices.length;
  }

  prevSlide(): void {
    this.currentSlide =
      this.currentSlide === 0
        ? this.similarServices.length - 1
        : this.currentSlide - 1;
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
  }

  // ============================================
  // BUBBLE BURST & WELCOME POPUP METHODS
  // ============================================

  triggerWelcomeExperience(event: MouseEvent): void {
    this.triggerBubbleBurst(event);
    this.showWelcomePopupAfterDelay();
  }

  triggerBubbleBurst(event: MouseEvent): void {
    // Purane bubbles clear karein taaki memory leak na ho
    this.bubbles = [];

    // Theme ke hisaab se vibrant colors
    const colors = [
      '#667eea',
      '#764ba2',
      '#00f2fe',
      '#ffffff',
      '#a0aec0',
      '#48bb78',
      '#ed64a6',
      '#f6ad55',
      '#63b3ed',
      '#b794f4',
    ];
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();

    // Badge ka center point
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // 50 Bubbles generate karein with wider spread
    for (let i = 0; i < 50; i++) {
      const angle = Math.random() * Math.PI * 2; // Random direction
      const velocity = 150 + Math.random() * 400; // Wider spread (150px to 550px)
      const tx = Math.cos(angle) * velocity;
      const ty = Math.sin(angle) * velocity;

      this.bubbles.push({
        x: centerX,
        y: centerY,
        size: Math.random() * 14 + 6, // Size between 6px and 20px
        color: colors[Math.floor(Math.random() * colors.length)],
        tx: tx,
        ty: ty,
        delay: Math.random() * 0.3,
        id: Date.now() + i,
      });
    }

    // Add some extra large slow bubbles for premium feel
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 200 + Math.random() * 250;

      this.bubbles.push({
        x: centerX,
        y: centerY,
        size: Math.random() * 20 + 20, // 20px to 40px (large)
        color: colors[Math.floor(Math.random() * colors.length)],
        tx: Math.cos(angle) * velocity,
        ty: Math.sin(angle) * velocity,
        delay: Math.random() * 0.5,
        id: Date.now() + 100 + i,
      });
    }

    // 3.5 seconds ke baad bubbles ko DOM se hata dein
    setTimeout(() => {
      this.bubbles = [];
    }, 3500);
  }

  showWelcomePopupAfterDelay(): void {
    // Generate mini particles for popup background
    this.popupParticles = [];
    const colors = ['#667eea', '#764ba2', '#00f2fe', '#48bb78', '#ed64a6'];

    for (let i = 0; i < 20; i++) {
      this.popupParticles.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 2,
      });
    }

    // Popup 800ms baad show hoga (bubbles ke baad)
    setTimeout(() => {
      this.showWelcomePopup = true;

      // Auto close after 5 seconds
      this.popupAutoCloseTimer = setTimeout(() => {
        this.closeWelcomePopup();
      }, 5000);
    }, 800);
  }

  closeWelcomePopup(): void {
    this.showWelcomePopup = false;
    if (this.popupAutoCloseTimer) {
      clearTimeout(this.popupAutoCloseTimer);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.popupAutoCloseTimer) {
      clearTimeout(this.popupAutoCloseTimer);
    }
  }

  // Sirf ye properties aur methods add/update karein

// Properties add karein
isMarqueePaused: boolean = false;
marqueeDuration: number = 25; // seconds
duplicatedServices: any[] = [];

// similarServices array (already hai, same rakhein)
similarServicesNew = [
  {
    title: 'Registration of Firms (ROF)',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&h=400&fit=crop',
    link: '/partnership-firm',
  },
  {
    title: 'Section 8 Company (NGO) Registration',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop',
    link: '/section8-company',
  },
  {
    title: 'One Person Company (OPC) Registration',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&h=400&fit=crop',
    link: '/opc-registration',
  },
];


// Marquee methods add karein
onMarqueeMouseEnter(): void {
  this.isMarqueePaused = true;
}

onMarqueeMouseLeave(): void {
  this.isMarqueePaused = false;
}

// startAutoSlide() method hata dein ya comment kar dein
// startAutoSlide(): void {
//   setInterval(() => {
//     this.nextSlide();
//   }, 5000);
// }

// nextSlide(), prevSlide(), goToSlide() methods bhi hata sakte hain
// kyunki ab marquee automatic chalta hai
}

