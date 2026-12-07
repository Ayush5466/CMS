import { Component, signal, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, state, style, transition, animate, query, stagger } from '@angular/animations';

interface Benefit {
  icon: string;
  title: string;
  description: string;
}

interface ServiceCard {
  title: string;
  description: string;
}

@Component({
  selector: 'app-onepersoncompany',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './onepersoncompany.component.html',
  styleUrls: ['./onepersoncompany.component.scss'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('600ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('fadeInLeft', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-30px)' }),
        animate('700ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('fadeInRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(30px)' }),
        animate('700ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ])
    ]),
    trigger('stagger', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger('150ms', [
            animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('scaleIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.9)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class OnepersoncompanyComponent implements OnInit, AfterViewInit {
  isVisible = signal(false);
  
  opcBenefits = signal<Benefit[]>([
    {
      icon: 'shield',
      title: 'Limited Liability',
      description: 'Personal assets are protected from business liabilities.'
    },
    {
      icon: 'building',
      title: 'Separate Legal Entity',
      description: 'The OPC exists independently of its owner, ensuring continuity.'
    },
    {
      icon: 'settings',
      title: 'Easy to Manage',
      description: 'Fewer compliances compared to a Private Limited Company.'
    },
    {
      icon: 'user',
      title: 'Single Owner Control',
      description: 'Enjoy complete ownership and control while gaining corporate status.'
    }
  ]);

  eligibilityCriteria = signal<string[]>([
    'Only one person can be the shareholder and director',
    'Must be an Indian resident (living in India for at least 120 days)',
    'Nominee required in case of death or incapacity'
  ]);

  documentsRequired = signal<string[]>([
    'PAN Card and Aadhaar Card of the owner',
    'Passport-size photograph',
    'Address proof (Bank statement, utility bill, etc.)',
    'Registered office address proof',
    'Consent of nominee and nominee\'s ID & address proof'
  ]);

  registrationProcess = signal<string[]>([
    'Obtain Digital Signature Certificate (DSC)',
    'Apply for Director Identification Number (DIN)',
    'Name Reservation - Reserve a unique company name',
    'File Incorporation Documents with MCA',
    'Get Certificate of Incorporation along with PAN & TAN',
    'Start Business Operations and open a current bank account'
  ]);

  serviceCards = signal<ServiceCard[]>([
    {
      title: 'Free Expert Consultation',
      description: 'Get guidance from our experienced professionals'
    },
    {
      title: 'Document Collection & Preparation',
      description: 'We handle all documentation efficiently'
    },
    {
      title: 'Quick MCA Filing & Approval',
      description: 'Fast-track your registration process'
    },
    {
      title: 'Nominee Consent & Legal Drafting',
      description: 'Complete legal support and documentation'
    }
  ]);

  ngOnInit() {
    this.isVisible.set(true);
  }

  ngAfterViewInit() {
    // Add intersection observer for scroll animations
    this.setupScrollAnimations();
  }

  setupScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      observer.observe(el);
    });
  }

  onGetInTouch() {
    console.log('Get in touch clicked');
    // Add your contact logic here
  }

  trackByIndex(index: number, item: any): number {
    return index;
  }
}