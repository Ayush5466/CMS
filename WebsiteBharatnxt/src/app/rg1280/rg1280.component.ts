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
  selector: 'app-rg1280',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './rg1280.component.html',
  styleUrl: './rg1280.component.scss',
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
export class Rg1280Component implements OnInit, OnDestroy {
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
    backgroundImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1920&q=80',
    title: '12A & 80G Registration',
    subtitle: 'Obtain 12A and 80G certifications to avail tax exemptions and enable donors to claim tax benefits. Essential for NGOs and charitable organizations seeking greater credibility and funding opportunities.',
    buttonText: 'Get In Touch'
  };

  aboutService = {
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
    title: 'About 12A & 80G Registration',
    description: 'Section 12A and 80G of the Income Tax Act, 1961 are crucial registrations for NGOs, Trusts, and Section 8 Companies in India. 12A registration provides tax exemption on the surplus income of the organization, while 80G registration allows donors to claim tax deductions on their contributions. Together, these certifications significantly enhance the credibility and fundraising capacity of charitable organizations.',
    buttonText: 'Learn More'
  };

  whyChooseSection = [
    {
      icon: 'bi-receipt-cutoff',
      title: 'Tax Exemption',
      description: 'Income of the organization becomes completely tax-free under Section 12A.'
    },
    {
      icon: 'bi-patch-check-fill',
      title: 'Increased Credibility',
      description: 'Recognized as a legitimate non-profit entity by the Income Tax Department.'
    },
    {
      icon: 'bi-gift-fill',
      title: 'Donor Incentive',
      description: 'Donors receive tax deductions under Section 80G on their contributions.'
    },
    {
      icon: 'bi-trophy-fill',
      title: 'Eligibility for Grants',
      description: 'Helps secure government and international grants and CSR funding.'
    }
  ];

  eligibilityCriteria = [
    'Must be a registered NGO, Trust, or Section 8 Company',
    'Organization must not be engaged in profit-making activities',
    'Proper maintenance of books of accounts and annual audits',
    'Must comply with income tax guidelines for charitable institutions'
  ];

  documentsRequired = [
    'PAN card of the NGO/Trust/Company',
    'Registration certificate and MOA/AOA or Trust Deed',
    'Bank account details',
    'Identity and address proofs of trustees/directors',
    'Utility bill of registered office',
    'Financial statements of the last 3 years (if applicable)'
  ];

  registrationProcess: ProcessStep[] = [
    {
      number: '01',
      title: 'Application Filing',
      description: 'Submit Form 10A for 12A and Form 10G for 80G registration'
    },
    {
      number: '02',
      title: 'Document Verification',
      description: 'Income Tax Department may ask for additional documents'
    },
    {
      number: '03',
      title: 'Field Inquiry (if required)',
      description: 'By IT officers for validation of the organization'
    },
    {
      number: '04',
      title: 'Issuance of Certificate',
      description: 'Registration Certificate issued upon approval'
    }
  ];

  whyChooseUsServices = [
    {
      icon: 'bi-rocket-takeoff',
      title: 'End-to-End Application Handling',
      description: 'Complete assistance from filing to certificate issuance'
    },
    {
      icon: 'bi-chat-square-text',
      title: 'Expert Consultation & Eligibility Check',
      description: 'Professional guidance on eligibility and requirements'
    },
    {
      icon: 'bi-file-earmark-check',
      title: 'Document Preparation & Review',
      description: 'Thorough preparation and review of all documents'
    },
    {
      icon: 'bi-telephone-forward',
      title: 'Follow-ups with Income Tax Department',
      description: 'Regular follow-ups until successful registration'
    }
  ];

  similarServices = [
    {
      image: 'https://images.unsplash.com/photo-1579621970795-87facc2f976d?w=600&q=80',
      title: 'Nidhi Company Registration'
    },
    {
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&q=80',
      title: 'Registration of Firms (ROF)'
    },
    {
      image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=600&q=80',
      title: 'Section 8 Company (NGO) Registration'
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
    }
  ];

  duplicatedServices = [...this.similarServices, ...this.similarServices, ...this.similarServices];

  welcomeFeatures = [
    'Expert Consultation',
    '100% Compliance',
    'Quick Processing',
    'Tax Exemption Support'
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