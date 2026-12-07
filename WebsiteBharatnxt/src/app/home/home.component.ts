import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnInit,
  OnDestroy,
  signal,
  PLATFORM_ID,
  inject,
  HostListener
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';

interface Testimonial {
  text: string;
  author: string;
  rating: number;
}

interface StatItem {
  target: number;
  current: number;
  suffix: string;
  label: string;
  subLabel?: string;
  colorClass: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);

  @ViewChild('videoPlayer') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('statsSection') statsSection!: ElementRef<HTMLElement>;
  @ViewChild('whyChooseSection') whyChooseSection!: ElementRef<HTMLElement>;
  @ViewChild('aboutSection') aboutSection!: ElementRef<HTMLElement>;
  @ViewChild('partnerSection') partnerSection!: ElementRef<HTMLElement>;
  @ViewChild('testimonialSection') testimonialSection!: ElementRef<HTMLElement>;

  // Mouse tracking signals for spotlight effect
  mouseX = signal(0);
  mouseY = signal(0);

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    this.mouseX.set(event.clientX);
    this.mouseY.set(event.clientY);
  }

  // Complete stats data grid
  stats: StatItem[] = [
    { target: 5, current: 0, suffix: '+', label: 'Years Experience', colorClass: 'text-purple' },
    { target: 5000, current: 0, suffix: '+', label: 'Projects Completed', colorClass: 'text-orange' },
    { target: 300, current: 0, suffix: '+', label: 'Services Offered', colorClass: 'text-green' },
    { target: 100, current: 0, suffix: '+', label: 'Professional Experts', colorClass: 'text-blue' },
    { target: 30, current: 0, suffix: '+', label: 'Cr of Fund secured', subLabel: 'by 250+ business', colorClass: 'text-pink' },
    { target: 2000, current: 0, suffix: '+', label: 'Startup Support', colorClass: 'text-yellow' }
  ];

  // Testimonial State Management
  currentIndex = signal(0);
  private autoPlayTimer: any;
  private readonly INTERVAL_TIME = 4000; 

  testimonials: Testimonial[] = [
    {
      text: 'BharatNXT Wave gave our start-up the direction it needed! Their team patiently guided us through every stage – from business planning to funding strategy. Highly recommended for anyone starting their entrepreneurial journey.',
      author: 'Priya Mehta',
      rating: 5
    },
    {
      text: 'As a first-time entrepreneur, I was overwhelmed with paperwork and compliance. BharatNXT Wave made everything so simple and stress-free. Their expertise and professionalism are unmatched.',
      author: 'Rahul Verma',
      rating: 5
    },
    {
      text: 'The team at BharatNXT Wave helped us get startup registration, guided us on government schemes, and even assisted with our pitch deck. Their support has been crucial to our growth!',
      author: 'Anjali Desai',
      rating: 5
    },
    {
      text: 'Reliable, transparent, and always available – BharatNXT Wave truly understands start-ups. We got much more than just consultation – we got a long-term partner.',
      author: 'Mohammed Irfan',
      rating: 5
    }
  ];

  private statsObserver!: IntersectionObserver;
  private revealObserver!: IntersectionObserver;
  private animationFrameId!: number;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoPlay();
    }
  }

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    // === 1. VIDEO AUTOPLAY ENGINE ===
    if (this.videoElement?.nativeElement) {
      const video = this.videoElement.nativeElement;
      video.muted = true;
      video.setAttribute('muted', '');
      video.playsInline = true;
      video.setAttribute('playsinline', '');

      const playVideoFallback = () => {
        video.play().then(() => removeFallbackListeners()).catch(err => console.log('Touch playback deferred:', err));
      };
      const addFallbackListeners = () => {
        document.addEventListener('touchstart', playVideoFallback, { passive: true });
        document.addEventListener('click', playVideoFallback, { passive: true });
      };
      const removeFallbackListeners = () => {
        document.removeEventListener('touchstart', playVideoFallback);
        document.removeEventListener('click', playVideoFallback);
      };

      video.addEventListener('canplay', () => {
        video.play().catch(error => {
          console.log('Autoplay blocked. Initializing fallbacks...', error);
          addFallbackListeners();
        });
      }, { once: true });

      if (video.readyState >= 3) {
        video.play().catch(() => addFallbackListeners());
      }
    }

    // === 2. STATS COUNTER OBSERVER ===
    if (this.statsSection?.nativeElement) {
      if (typeof IntersectionObserver === 'undefined') {
        this.animateCounters();
      } else {
        this.statsObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.animateCounters();
            } else {
              this.cancelCurrentAnimation();
              this.stats.forEach(stat => stat.current = 0);
            }
          });
        }, { threshold: 0.05 });
        this.statsObserver.observe(this.statsSection.nativeElement);
      }
    }

    // === 3. UNIVERSAL SCROLL REVEAL OBSERVER ===
    const sectionsToReveal = [
      this.aboutSection,
      this.statsSection,
      this.partnerSection,
      this.whyChooseSection,
      this.testimonialSection
    ].filter(s => s?.nativeElement);

    if (typeof IntersectionObserver === 'undefined') {
      sectionsToReveal.forEach(section => section.nativeElement.classList.add('animate-active'));
      return;
    }

    this.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-active');
        } else {
          entry.target.classList.remove('animate-active'); // Retrigger animation on scroll back
        }
      });
    }, { threshold: 0.05 });

    sectionsToReveal.forEach(section => {
      this.revealObserver.observe(section.nativeElement);
    });
  }

  animateCounters() {
    this.cancelCurrentAnimation();
    const duration = 2000;
    const startTime = performance.now();

    const updateCounter = (currentTime: number) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const easeOutProgress = 1 - Math.pow(1 - progress, 3);

      this.stats.forEach(stat => {
        stat.current = Math.floor(easeOutProgress * stat.target);
      });

      if (progress < 1) {
        this.animationFrameId = requestAnimationFrame(updateCounter);
      } else {
        this.stats.forEach(stat => stat.current = stat.target);
      }
    };
    this.animationFrameId = requestAnimationFrame(updateCounter);
  }

  private cancelCurrentAnimation() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
  }

  startAutoPlay() {
    this.stopAutoPlay();
    this.autoPlayTimer = setInterval(() => this.nextSlide(), this.INTERVAL_TIME);
  }

  stopAutoPlay() {
    if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);
  }

  nextSlide() {
    const next = (this.currentIndex() + 1) % this.testimonials.length;
    this.currentIndex.set(next);
  }

  prevSlide() {
    const prev = (this.currentIndex() - 1 + this.testimonials.length) % this.testimonials.length;
    this.currentIndex.set(prev);
  }

  manualNext() {
    this.nextSlide();
    if (isPlatformBrowser(this.platformId)) this.startAutoPlay();
  }

  manualPrev() {
    this.prevSlide();
    if (isPlatformBrowser(this.platformId)) this.startAutoPlay();
  }

  ngOnDestroy() {
    this.stopAutoPlay();
    this.cancelCurrentAnimation();
    if (this.statsObserver) this.statsObserver.disconnect();
    if (this.revealObserver) this.revealObserver.disconnect();
  }
}