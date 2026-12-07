import { Component, signal, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, query, stagger, state } from '@angular/animations';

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
  selector: 'app-nidhi-company',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './nidhi-company.component.html',
  styleUrls: ['./nidhi-company.component.scss'],
  animations: [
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
    trigger('zoomIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ]),
    trigger('stagger', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(30px)' }),
          stagger('120ms', [
            animate('600ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('rotateIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'rotate(-180deg) scale(0.5)' }),
        animate('800ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'rotate(0) scale(1)' }))
      ])
    ]),
    trigger('slideInScale', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-30px) scale(0.95)' }),
        animate('700ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateX(0) scale(1)' }))
      ])
    ])
  ]
})
export class NidhiCompanyComponent implements OnInit, AfterViewInit {
  isVisible = signal(false);
  activeStep = signal(0);

  nidhiBenefits = signal<Benefit[]>([
    {
      icon: 'piggy-bank',
      title: 'Encourages Saving',
      description: 'Promotes financial discipline and savings among members.'
    },
    {
      icon: 'exchange',
      title: 'Easy Lending & Borrowing',
      description: 'Facilitates secure lending and borrowing between members.'
    },
    {
      icon: 'building',
      title: 'Separate Legal Entity',
      description: 'Provides legal recognition and perpetual existence.'
    },
    {
      icon: 'shield',
      title: 'Low Operational Risk',
      description: 'Functions within a defined membership, reducing risk exposure.'
    }
  ]);

  eligibilityCriteria = signal<string[]>([
    'Minimum 7 Members and 3 Directors',
    'At least Rs. 10 Lakhs in share capital',
    'Unique company name with "Nidhi Limited" as suffix',
    'Registered office in India',
    'Comply with Nidhi Rules, 2014'
  ]);

  documentsRequired = signal<string[]>([
    'PAN Card and Aadhaar Card of all directors and members',
    'Passport-size photographs',
    'Address proof (Bank statement, utility bill, etc.)',
    'Proof of registered office (Rent Agreement/Ownership proof)',
    'Digital Signature Certificate (DSC) for directors',
    'Director Identification Number (DIN)'
  ]);

  registrationProcess = signal<string[]>([
    'Obtain DSC and DIN – For all directors',
    'Reserve Name – Apply through the MCA portal',
    'File Incorporation Application (SPICe+) – Submit MOA, AOA, and other documents',
    'Get Certificate of Incorporation – Including Company PAN & TAN',
    'Post-Incorporation Compliance – Open a bank account, issue shares, and meet membership requirements'
  ]);

  serviceCards = signal<ServiceCard[]>([
    {
      title: 'End-to-End Registration Support',
      description: 'Complete assistance from start to finish'
    },
    {
      title: 'Legal Drafting (MOA & AOA)',
      description: 'Professional drafting of all legal documents'
    },
    {
      title: 'MCA Filings & Documentation',
      description: 'Expert handling of all regulatory filings'
    },
    {
      title: 'Post-Incorporation Advisory',
      description: 'Ongoing support after registration'
    }
  ]);

  ngOnInit() {
    this.isVisible.set(true);
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
    this.startStepAnimation();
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

  startStepAnimation() {
    setInterval(() => {
      const current = this.activeStep();
      this.activeStep.set((current + 1) % this.registrationProcess().length);
    }, 3000);
  }

  onGetInTouch() {
    console.log('Get in touch clicked');
  }
}