import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { trigger, transition, style, animate, query, stagger, state } from '@angular/animations';

interface Benefit {
  icon: string;
  title: string;
  description: string;
}

interface ServiceCard {
  icon: string;
  title: string;
  description: string;
}

interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

interface Bubble {
  x: number;
  y: number;
  size: number;
  color: string;
  tx: number;
  ty: number;
  delay: number;
}

interface Particle {
  x: number;
  y: number;
  color: string;
  delay: number;
}

@Component({
  selector: 'app-startupindiacertificate',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './startupindiacertificate.component.html',
  styleUrl: './startupindiacertificate.component.scss',
  animations: [
    trigger('pageLoad', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('800ms ease-out', style({ opacity: 1 }))
      ])
    ]),
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(40px)' }),
        animate('700ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('fadeInDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-40px)' }),
        animate('700ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('fadeInLeft', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-50px)' }),
        animate('800ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('fadeInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(50px)' }),
        animate('800ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('slideInLeft', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-100px)' }),
        animate('900ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('slideInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(100px)' }),
        animate('900ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('zoomIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ]),
    trigger('scaleIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.9)' }),
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ]),
    trigger('listStagger', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger('120ms', [
            animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('cardStagger', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(30px) scale(0.95)' }),
          stagger('150ms', [
            animate('700ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('popupAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8) translateY(30px)' }),
        animate('600ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
      ]),
      transition(':leave', [
        animate('400ms ease-in', style({ opacity: 0, transform: 'scale(0.9) translateY(20px)' }))
      ])
    ])
  ]
})
export class StartupindiacertificateComponent implements OnInit, OnDestroy {
  isVisible = true;
  showWelcomePopup = true;
  scrollPosition = 0;
  scrolledSections: { [key: string]: boolean } = {};
  isMarqueePaused = false;
  marqueeDuration = 25;
  bubbles: Bubble[] = [];
  popupParticles: Particle[] = [];
  private observer: IntersectionObserver | null = null;

  heroData = {
    backgroundImage: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1920&q=80',
    title: 'Start-Up India Certificate',
    subtitle: 'Get recognized under the Startup India initiative and unlock access to government benefits, funding opportunities, tax incentives, and startup support programs.',
    buttonText: 'Get In Touch'
  };

  aboutService = {
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80',
    title: 'About Start-Up India Certificate',
    description: 'The Start-Up India initiative, launched by the Government of India, is a flagship program to build a strong ecosystem that is conducive to the growth of start-up businesses, drive sustainable economic growth, and generate large-scale employment opportunities. Through this initiative, the Government aims to empower start-ups to grow and innovate on a large scale. The Start-Up India Certificate, issued by DPIIT (Department for Promotion of Industry and Internal Trade), is the gateway to availing various benefits under this scheme.',
    buttonText: 'Learn More'
  };

  whyChooseSection = [
    {
      icon: 'bi-cash-coin',
      title: 'Income Tax Exemption',
      description: 'Eligible start-ups can enjoy a 3-year tax holiday within their first 10 years of incorporation.'
    },
    {
      icon: 'bi-shield-check',
      title: 'Self-Certification',
      description: 'Self-certification compliance under 9 labor and 3 environmental laws for ease of doing business.'
    },
    {
      icon: 'bi-lightbulb',
      title: 'Fast-Track Patent Applications',
      description: 'Fast-track patent applications with up to 80% rebate on patent filing fees.'
    },
    {
      icon: 'bi-graph-up-arrow',
      title: 'Funding Support',
      description: 'Access to Start-Up India Fund of Funds (FFS) and other government funding schemes.'
    }
  ];

  eligibilityCriteria = [
    'Must be a Private Limited Company, LLP, or Registered Partnership Firm',
    'Not more than 10 years old from the date of incorporation',
    'Annual turnover should not exceed INR 100 crores in any of the previous financial years',
    'Must be working towards innovation, development, or improvement of products/services',
    'Should not have been formed by splitting up or reconstructing an existing business'
  ];

  documentsRequired = [
    'Incorporation/Registration Certificate',
    'PAN Card of the company',
    'Details of the Directors/Partners',
    'Business pitch or brief description of products/services',
    'Website or product demonstration link (if available)',
    'Annual financial statements (if applicable)'
  ];

  registrationProcess: ProcessStep[] = [
    {
      number: '01',
      title: 'Create Account',
      description: 'Create an account on the Start-Up India portal with valid credentials'
    },
    {
      number: '02',
      title: 'Fill Recognition Form',
      description: 'Fill in the Start-Up Recognition Form with accurate business details'
    },
    {
      number: '03',
      title: 'Upload Documents',
      description: 'Upload required documents and detailed business information'
    },
    {
      number: '04',
      title: 'DPIIT Approval',
      description: 'Review and approval by the Department for Promotion of Industry and Internal Trade (DPIIT)'
    },
    {
      number: '05',
      title: 'Receive Certificate',
      description: 'Receive Start-Up Recognition Certificate and access benefits under the scheme'
    }
  ];

  whyChooseUsServices = [
    {
      icon: 'bi-chat-square-dots',
      title: 'Consultation on Eligibility & Benefits',
      description: 'Expert guidance on eligibility criteria and available benefits'
    },
    {
      icon: 'bi-file-earmark-arrow-up',
      title: 'Document Preparation & Upload',
      description: 'Complete assistance with document preparation and portal upload'
    },
    {
      icon: 'bi-clipboard-check',
      title: 'DPIIT Form Filing',
      description: 'Professional handling of DPIIT recognition form filing'
    },
    {
      icon: 'bi-journal-text',
      title: 'Support in Business Plan Drafting',
      description: 'Expert support in drafting compelling business plans'
    }
  ];

  similarServices = [
    {
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80',
      title: 'IEC Code'
    },
    {
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&q=80',
      title: 'ZED Certification'
    },
    {
      image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=600&q=80',
      title: 'ISO Certification'
    },
    {
      image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=80',
      title: 'MSME Registration'
    },
    {
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80',
      title: 'Trademark Registration'
    },
    {
      image: 'https://images.unsplash.com/photo-1579621970795-87facc2f976d?w=600&q=80',
      title: 'FSSAI License'
    }
  ];

  duplicatedServices = [...this.similarServices, ...this.similarServices, ...this.similarServices];

  welcomeFeatures = [
    'Expert Consultation',
    '100% Compliance',
    'Quick Processing',
    'DPIIT Support'
  ];

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit() {
    this.initializePopupParticles();
    setTimeout(() => {
      this.setupIntersectionObserver();
    }, 100);
  }

  ngOnDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  initializePopupParticles() {
    const colors = ['#667eea', '#764ba2', '#00f2fe', '#48bb78'];
    for (let i = 0; i < 20; i++) {
      this.popupParticles.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 4
      });
    }
  }

  setupIntersectionObserver() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const section = entry.target.getAttribute('data-section');
          if (section) {
            if (entry.isIntersecting) {
              this.scrolledSections[section] = true;
            }
          }
        });
      },
      { threshold: 0.2 }
    );

    document.querySelectorAll('[data-section]').forEach((el) => {
      this.observer!.observe(el);
    });
  }

  @HostListener('window:scroll', ['$event'])
  onScroll() {
    this.scrollPosition = window.pageYOffset;
  }

  closeWelcomePopup() {
    this.showWelcomePopup = false;
    this.triggerBubbleBurst();
  }

  triggerBubbleBurst() {
    const colors = ['#667eea', '#764ba2', '#00f2fe', '#48bb78', '#fbbf24'];
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 * i) / 30;
      const distance = 200 + Math.random() * 300;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      this.bubbles.push({
        x: centerX,
        y: centerY,
        size: 10 + Math.random() * 20,
        color: colors[Math.floor(Math.random() * colors.length)],
        tx,
        ty,
        delay: Math.random() * 0.3
      });
    }

    setTimeout(() => {
      this.bubbles = [];
    }, 3500);
  }

  triggerWelcomeExperience(event: Event) {
    event.stopPropagation();
    this.showWelcomePopup = true;
    this.triggerBubbleBurst();
  }

  onMarqueeMouseEnter() {
    this.isMarqueePaused = true;
  }

  onMarqueeMouseLeave() {
    this.isMarqueePaused = false;
  }
}