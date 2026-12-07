import { Component, HostListener, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Feature {
  value: string;
  label: string;
}

interface MissionVisionItem {
  title: string;
  description: string;
  icon: string;
  iconClass: string;
  decoClass: string;
}

interface GalleryImage {
  src: string;
  alt: string;
}

interface WhyChooseFeature {
  title: string;
  description: string;
  icon: string;
}

interface TeamMember {
  name: string;
  role: string;
  description: string;
  image: string;
  socials: Array<{
    type: string;
    url: string;
    icon: string;
  }>;
}

@Component({
  selector: 'app-aboutus',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './aboutus.component.html',
  styleUrl: './aboutus.component.scss',
})
export class AboutusComponent implements OnInit, OnDestroy {
  // ✅ VIDEO PROPERTIES (Added for video background)
  @ViewChild('promoVideo') promoVideo!: ElementRef<HTMLVideoElement>;
  isVideoPlaying = false;
  isMuted = true;

  // Scroll tracking
  lastScrollTop = 0;
  scrollDirection: 'up' | 'down' = 'down';
  private observer: IntersectionObserver | null = null;

  constructor(private sanitizer: DomSanitizer) { }

  // Data arrays
  features: Feature[] = [
    { value: '20K+', label: 'Businesses Supported' },
    { value: '5+', label: 'Years Experience' },
    { value: '98%', label: 'Client Satisfaction' }
  ];

  // ✅ Safe HTML function for SVG icons
  getSafeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  ngAfterViewInit(): void {
    const video = this.promoVideo.nativeElement;

    video.muted = true; // Browser autoplay policy
    video.play()
      .then(() => {
        this.isVideoPlaying = true;
      })
      .catch(err => {
        console.error('Autoplay failed:', err);
      });
  }


  missionVision: MissionVisionItem[] = [
    {
      title: 'Our Mission',
      description: 'To simplify the entrepreneurial journey of startups and MSMEs in India by providing accessible, reliable, and affordable consulting services. We empower businesses with the tools, knowledge, and support they need to thrive in today\'s competitive landscape.',
      icon: '🎯',
      iconClass: 'mission-icon',
      decoClass: 'mission-deco'
    },
    {
      title: 'Our Vision',
      description: 'To become the leading consulting partner for small businesses and startups, fostering innovation and economic growth across India. We envision a future where every entrepreneur has the opportunity to succeed and make a lasting impact.',
      icon: '🚀',
      iconClass: 'vision-icon',
      decoClass: 'vision-deco'
    }
  ];

  galleryImages: GalleryImage[] = [
    { src: 'assets/img1.jpg', alt: 'Team Collaboration' },
    { src: 'assets/img2.jpg', alt: 'Expert Consultation' },
    { src: 'assets/img3.jpg', alt: 'Business Strategy' },
    { src: 'assets/img4.jpg', alt: 'Client Success' }
  ];

  whyChooseFeatures: WhyChooseFeature[] = [
    {
      title: 'Deep understanding of Indian MSME challenges',
      description: 'We know the unique obstacles faced by Indian businesses and provide tailored solutions.',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>'
    },
    {
      title: 'Tailored, actionable solutions',
      description: 'Custom strategies designed specifically for your business needs and goals.',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>'
    },
    {
      title: 'A team of experienced consultants',
      description: 'Expert professionals with years of industry experience and proven track records.',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>'
    },
    {
      title: 'Commitment to your success',
      description: 'Your growth is our priority. We\'re with you every step of the way.',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>'
    }
  ];

  teamMembers: TeamMember[] = [
    {
      name: 'Prashant Tiwari',
      role: 'CEO & Founder',
      description: 'Leading the vision and strategy for our company',
      image: 'assets/prashant-tiwari.jpg',
      socials: [
        { type: 'linkedin', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"/></svg>' },
        { type: 'twitter', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231z"/></svg>' },
        { type: 'email', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>' }
      ]
    },
    {
      name: 'Sumit Ray',
      role: 'Lead Consultant',
      description: 'Expert guidance for MSME compliance & growth',
      image: 'assets/sumit-ray.jpg',
      socials: [
        { type: 'linkedin', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"/></svg>' },
        { type: 'twitter', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231z"/></svg>' },
        { type: 'email', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>' }
      ]
    },
    {
      name: 'Pawan Singh',
      role: 'Lead Consultant',
      description: 'Expert guidance for MSME compliance & growth',
      image: 'assets/pawan-singh.jpg',
      socials: [
        { type: 'linkedin', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"/></svg>' },
        { type: 'twitter', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231z"/></svg>' },
        { type: 'email', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>' }
      ]
    },
    // {
    //   name: 'Nakul Bisht',
    //   role: 'Lead Consultant',
    //   description: 'Expert guidance for MSME compliance & growth',
    //   image: 'assets/nakul-bisht.jpg',
    //   socials: [
    //     { type: 'linkedin', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"/></svg>' },
    //     { type: 'twitter', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231z"/></svg>' },
    //     { type: 'email', url: '#', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>' }
    //   ]
    // }
  ];

  ngOnInit(): void {
    this.preloadCriticalImages();
    this.initScrollAnimations();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    // ✅ Cleanup video on destroy
    if (this.promoVideo?.nativeElement) {
      this.promoVideo.nativeElement.pause();
      this.promoVideo.nativeElement.src = '';
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > this.lastScrollTop) {
      this.scrollDirection = 'down';
    } else {
      this.scrollDirection = 'up';
    }

    this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
  }

  handleImageError(event: Event, type: 'banner' | 'about' | 'mission'): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';

    const fallbackGradients: Record<string, string> = {
      banner: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      about: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      mission: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 100%)'
    };

    const parent = img.parentElement;
    if (parent) {
      parent.style.background = fallbackGradients[type] || fallbackGradients['about'];

      if (type === 'about') {
        parent.style.minHeight = '450px';
        parent.style.borderRadius = '24px';
      }
    }

    console.warn(`🖼️ Image failed to load: ${type} - Fallback applied`);
  }

  exploreServices(): void {
    console.log('🔍 Explore Services clicked');
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  learnMore(): void {
    console.log('📚 Learn More clicked');
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  getStarted(): void {
    console.log('🚀 Get Started clicked');
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // ✅ VIDEO CONTROL METHODS (Added)
  toggleVideo(): void {
    if (!this.promoVideo?.nativeElement) return;
    const video = this.promoVideo.nativeElement;
    
    if (video.paused) {
      video.play().then(() => {
        this.isVideoPlaying = true;
        this.isMuted = false;
        video.muted = false;
      }).catch(error => {
        console.warn('Video play failed:', error);
        // Fallback: Try with muted
        video.muted = true;
        video.play().then(() => {
          this.isVideoPlaying = true;  
          this.isMuted = true;
        }).catch(err => console.error('Video play failed completely:', err));
      });
    } else {
      video.pause();
      this.isVideoPlaying = false;
    }
  }

  togglePlayPause(event: Event): void {
    event.stopPropagation();
    if (!this.promoVideo?.nativeElement) return;

    const video = this.promoVideo.nativeElement;
    if (video.paused) {
      video.play().then(() => {
        this.isVideoPlaying = true;
      }).catch(error => {
        console.warn('Video play failed:', error);
      });
    } else {
      video.pause();
      this.isVideoPlaying = false;
    }
  }

  toggleMute(event: Event): void {
    event.stopPropagation();
    if (!this.promoVideo?.nativeElement) return;

    const video = this.promoVideo.nativeElement;
    video.muted = !video.muted;
    this.isMuted = video.muted;
  }

  private preloadCriticalImages(): void {
    const bannerImg = new Image();
    bannerImg.src = 'assets/about-banner.jpg';
  }

  private initScrollAnimations(): void {
    if (typeof window === 'undefined') return;

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          this.observer?.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll('.mission-card').forEach(card => {
      this.observer?.observe(card);
    });
  }
}