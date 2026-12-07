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
  selector: 'app-section8ngo',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './section8ngo.component.html',
  styleUrl: './section8ngo.component.scss',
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
export class Section8ngoComponent implements OnInit, OnDestroy {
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
    backgroundImage: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1920&q=80',
    title: 'Section 8 Company (NGO) Registration',
    subtitle: 'Register a non-profit organization dedicated to social, charitable, educational, or environmental causes. Section 8 Companies enjoy legal recognition and various government benefits.',
    buttonText: 'Get In Touch'
  };

  aboutService = {
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80',
    title: 'About Section 8 Company',
    description: 'A Section 8 Company is a non-profit organization registered under the Companies Act, 2013. It is formed for promoting commerce, art, science, sports, education, research, social welfare, religion, charity, protection of environment, or any such other object. The profits earned are applied towards promoting these objectives and no dividend is paid to its members.',
    buttonText: 'Learn More'
  };

  whyChooseSection8 = [
    {
      icon: 'bi-heart-fill',
      title: 'Non-Profit Legal Status',
      description: 'Gain credibility and trust among donors and stakeholders with official non-profit recognition.'
    },
    {
      icon: 'bi-building',
      title: 'Separate Legal Entity',
      description: 'The organization exists independently of its members with perpetual succession.'
    },
    {
      icon: 'bi-award',
      title: 'Government Recognition',
      description: 'Higher trust value when applying for grants, CSR funds, and partnerships.'
    },
    {
      icon: 'bi-shield-check',
      title: 'Tax Exemptions',
      description: 'Eligible for 12A and 80G registration for significant tax benefits.'
    }
  ];

  eligibilityCriteria = [
    'At least 2 Directors for private and 3 Directors for public Section 8 Company',
    'At least 1 Indian Resident Director',
    'Must have charitable or non-profit objectives',
    'No profit distribution allowed to members'
  ];

  documentsRequired = [
    'PAN Card and Aadhaar Card of all directors',
    'Passport-size photographs',
    'Address proof (Bank statement, utility bill, etc.)',
    'Registered office address proof (Rent Agreement/Ownership proof)',
    'Objectives and projected work of the NGO'
  ];

  registrationProcess: ProcessStep[] = [
    {
      number: '01',
      title: 'Digital Signature Certificate (DSC)',
      description: 'Obtain DSC for all directors from certifying authorities'
    },
    {
      number: '02',
      title: 'Director Identification Number (DIN)',
      description: 'Apply for DIN for all directors through MCA portal'
    },
    {
      number: '03',
      title: 'Name Reservation',
      description: 'Reserve unique name through RUN (Reserve Unique Name) service'
    },
    {
      number: '04',
      title: 'Filing SPICe+ Form',
      description: 'Submit SPICe+ Form with MOA & AOA to MCA'
    },
    {
      number: '05',
      title: 'Apply for Section 8 License',
      description: 'Apply for License under Section 8 from the Central Government'
    },
    {
      number: '06',
      title: 'Certificate of Incorporation',
      description: 'Certificate issued along with PAN & TAN upon approval'
    }
  ];

  whyChooseUsServices = [
    {
      icon: 'bi-rocket-takeoff',
      title: 'End-to-End Registration Process',
      description: 'Complete assistance from start to finish'
    },
    {
      icon: 'bi-file-earmark-text',
      title: 'Legal Drafting of MOA, AOA & Objectives',
      description: 'Professional drafting of all legal documents'
    },
    {
      icon: 'bi-cloud-upload',
      title: 'License Application from MCA',
      description: 'Expert handling of Section 8 license application'
    },
    {
      icon: 'bi-receipt',
      title: 'Tax Registration (12A, 80G)',
      description: 'Complete tax exemption registration support'
    }
  ];

  similarServices = [
    {
      image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=600&q=80',
      title: 'Section 8 Company'
    },
    {
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80',
      title: 'Private Limited Company'
    },
    {
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80',
      title: 'Limited Liability Partnership'
    },
    {
      image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=600&q=80',
      title: 'One Person Company'
    },
    {
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&q=80',
      title: 'Partnership Firm'
    },
    {
      image: 'https://images.unsplash.com/photo-1579621970795-87facc2f976d?w=600&q=80',
      title: 'Nidhi Company'
    }
  ];

  duplicatedServices = [...this.similarServices, ...this.similarServices, ...this.similarServices];

  welcomeFeatures = [
    'Expert Consultation',
    '100% Compliance',
    'Quick Processing',
    'Tax Registration Support'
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