import { Component, signal, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

interface Benefit {
  icon: string;
  title: string;
  description: string;
}

interface Feature {
  title: string;
  description: string;
}

interface ServiceCard {
  title: string;
  description: string;
}

@Component({
  selector: 'app-rof',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rof.component.html',
  styleUrls: ['./rof.component.scss'],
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
export class RofComponent implements OnInit, AfterViewInit {
  isVisible = signal(false);

  rofBenefits = signal<Benefit[]>([
    {
      icon: 'gavel',
      title: 'Legal Recognition',
      description: 'Enables the firm to file cases against partners or third parties.'
    },
    {
      icon: 'handshake',
      title: 'Dispute Resolution',
      description: 'Protects the rights of partners in case of conflicts.'
    },
    {
      icon: 'award',
      title: 'Credibility',
      description: 'Builds trust with clients, suppliers, and financial institutions.'
    },
    {
      icon: 'shield-check',
      title: 'Business Name Protection',
      description: "Your firm's name gets recorded with the Registrar."
    }
  ]);

  keyFeatures = signal<Feature[]>([
    {
      title: 'Partnership Structure',
      description: 'Minimum 2 Partners, maximum 20 Partners'
    },
    {
      title: 'Shared Responsibility',
      description: 'Shared Responsibility & Profits among partners'
    },
    {
      title: 'Partnership Deed',
      description: 'Governed by Partnership Deed'
    },
    {
      title: 'Collective Management',
      description: 'Joint decision-making and collective management'
    }
  ]);

  documentsRequired = signal<string[]>([
    'PAN Card of all partners',
    'Address Proof of partners (Aadhaar, Voter ID, etc.)',
    'Passport-size photographs',
    'Partnership Deed',
    'Proof of registered office (Rent Agreement/Utility Bill)',
    'Affidavit of intention to start a partnership business'
  ]);

  registrationProcess = signal<string[]>([
    'Draft the Partnership Deed – outlining roles, responsibilities, and profit-sharing',
    'Notarize the Deed – Get it signed and notarized by all partners',
    'Apply for Registration – Submit Form 1 along with the deed to the Registrar of Firms (ROF)',
    'Pay Government Fees – As applicable in your state',
    'Receive Certificate of Registration – upon successful verification'
  ]);

  serviceCards = signal<ServiceCard[]>([
    {
      title: 'Expert Consultation on Partnership Structure',
      description: 'Get professional guidance on structuring your partnership'
    },
    {
      title: 'Drafting & Notarization of Partnership Deed',
      description: 'Complete legal documentation and notarization services'
    },
    {
      title: 'ROF Filing & Government Liaison',
      description: 'We handle all filing and communication with authorities'
    },
    {
      title: 'Post-Registration Legal Advisory',
      description: 'Ongoing legal support after registration'
    }
  ]);

  ngOnInit() {
    this.isVisible.set(true);
  }

  ngAfterViewInit() {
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
  }
}