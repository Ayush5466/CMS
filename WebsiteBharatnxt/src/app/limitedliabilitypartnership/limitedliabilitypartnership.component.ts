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
} from '@angular/animations';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-limitedliabilitypartnership',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './limitedliabilitypartnership.component.html',
  styleUrl: './limitedliabilitypartnership.component.scss',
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
    trigger('numberCount', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.5) rotate(-10deg)' }),
        animate(
          '1000ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          style({ opacity: 1, transform: 'scale(1) rotate(0)' }),
        ),
      ]),
    ]),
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
export class LimitedliabilitypartnershipComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private destroy$ = new Subject<void>();

  isVisible = false;
  scrolledSections: { [key: string]: boolean } = {};
  scrollPosition = 0;

  // Marquee Variables
  isMarqueePaused: boolean = false;
  marqueeDuration: number = 25;
  duplicatedServices: any[] = [];

  // Bubble & Popup Variables
  bubbles: any[] = [];
  showWelcomePopup = false;
  popupParticles: any[] = [];
  private popupAutoCloseTimer: any;

  welcomeFeatures = [
    '5000+ LLPs Registered',
    'Expert Consultation',
    '24/7 Support Available',
  ];

  heroData = {
    title: 'Limited Liability Partnership (LLP)',
    subtitle:
      'Combine the flexibility of a partnership with the protection of limited liability. LLP registration is a popular choice for professionals, consultants, and small businesses seeking a modern business structure.',
    buttonText: 'Get in Touch',
    backgroundImage:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&h=1080&fit=crop',
  };

  aboutService = {
    title: 'Combine Flexibility with Protection',
    description:
      'A Limited Liability Partnership (LLP) is a modern business structure that combines the flexibility of a partnership with the protection of limited liability. LLP registration is a popular choice for professionals, consultants, and small businesses who want to protect their personal assets while maintaining operational freedom.',
    buttonText: 'Get Started Now',
    image:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=600&fit=crop',
  };

  whyChooseLLP = [
    {
      icon: 'bi-shield-lock',
      title: 'Limited Liability',
      description:
        'Partners are liable only to the extent of their agreed contributions.',
    },
    {
      icon: 'bi-building',
      title: 'Separate Legal Entity',
      description:
        'LLP is distinct from its partners, ensuring business continuity.',
    },
    {
      icon: 'bi-diagram-3',
      title: 'Flexible Structure',
      description:
        'No rigid ownership structure or heavy compliance requirements.',
    },
    {
      icon: 'bi-wallet2',
      title: 'Low Compliance Costs',
      description:
        'Compared to a Private Limited Company, LLPs have fewer regulatory requirements.',
    },
  ];

  eligibilityCriteria = [
    'Minimum 2 Designated Partners, at least one must be an Indian resident',
    'Digital Signature Certificate (DSC) for all designated partners',
    'Designated Partner Identification Number (DPIN)',
    'Unique LLP Name and Registered Office Address',
    'LLP Agreement outlining duties, rights, and profit-sharing',
  ];

  registrationProcess = [
    {
      number: '01',
      title: 'Obtain DSC & DPIN',
      description: 'Secure digital signatures and identification numbers',
    },
    {
      number: '02',
      title: 'Name Reservation',
      description: 'Apply for and reserve your unique LLP name',
    },
    {
      number: '03',
      title: 'Filing Incorporation Forms',
      description: 'Submit Form FiLLiP along with required documents',
    },
    {
      number: '04',
      title: 'LLP Agreement Filing',
      description: 'Draft and file the LLP Agreement with MCA',
    },
    {
      number: '05',
      title: 'Certificate of Incorporation',
      description: 'Receive your LLP Certificate and commence operations',
    },
  ];

  whyChooseUsServices = [
    {
      icon: 'bi-chat-dots',
      title: 'Free Consultation & Name Check',
    },
    {
      icon: 'bi-file-earmark-check',
      title: 'Document Preparation & Filing',
    },
    {
      icon: 'bi-lightning-charge',
      title: 'Fast MCA Approval & Certification',
    },
    {
      icon: 'bi-pencil-square',
      title: 'Customized LLP Agreement Drafting',
    },
  ];

  similarServices = [
    {
      title: 'Private Limited Company',
      image:
        'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&h=400&fit=crop',
      link: '/private-limited',
    },
    {
      title: 'One Person Company (OPC)',
      image:
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop',
      link: '/opc-registration',
    },
    {
      title: 'Partnership Firm',
      image:
        'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&h=400&fit=crop',
      link: '/partnership-firm',
    },
    {
      title: 'Section 8 Company (NGO)',
      image:
        'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&h=400&fit=crop',
      link: '/section8-company',
    },
  ];

  @HostListener('window:scroll', ['$event'])
  onScroll(event: Event): void {
    this.scrollPosition = window.pageYOffset;
  }

  ngOnInit(): void {
    this.isVisible = true;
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

  onMarqueeMouseEnter(): void {
    this.isMarqueePaused = true;
  }

  onMarqueeMouseLeave(): void {
    this.isMarqueePaused = false;
  }

  // ============================================
  // BUBBLE BURST & WELCOME POPUP
  // ============================================
  triggerWelcomeExperience(event: MouseEvent): void {
    this.triggerBubbleBurst(event);
    this.showWelcomePopupAfterDelay();
  }

  triggerBubbleBurst(event: MouseEvent): void {
    this.bubbles = [];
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
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 50; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 150 + Math.random() * 400;
      const tx = Math.cos(angle) * velocity;
      const ty = Math.sin(angle) * velocity;

      this.bubbles.push({
        x: centerX,
        y: centerY,
        size: Math.random() * 14 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        tx: tx,
        ty: ty,
        delay: Math.random() * 0.3,
        id: Date.now() + i,
      });
    }

    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 200 + Math.random() * 250;

      this.bubbles.push({
        x: centerX,
        y: centerY,
        size: Math.random() * 20 + 20,
        color: colors[Math.floor(Math.random() * colors.length)],
        tx: Math.cos(angle) * velocity,
        ty: Math.sin(angle) * velocity,
        delay: Math.random() * 0.5,
        id: Date.now() + 100 + i,
      });
    }

    setTimeout(() => {
      this.bubbles = [];
    }, 3500);
  }

  showWelcomePopupAfterDelay(): void {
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

    setTimeout(() => {
      this.showWelcomePopup = true;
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
}