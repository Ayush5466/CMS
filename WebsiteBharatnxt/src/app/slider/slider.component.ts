import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SliderItem {
  id: number;
  image: string;
  title: string;
  description: string;
  link?: string;
}

@Component({
  selector: 'app-slider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.scss'
})
export class SliderComponent implements OnInit {
  @Input() title: string = 'Similar Services';
  @Input() animationDuration: number = 30; // seconds

  isPaused: boolean = false;

  // Default 5 Images
  items: SliderItem[] = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=500&h=300&fit=crop',
      title: 'Company Registration',
      description: 'Complete company registration services with expert guidance',
      link: '/services/company-registration'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=300&fit=crop',
      title: 'NGO Registration Process',
      description: '12A 80G REG - Get your NGO registered quickly',
      link: '/services/ngo-registration'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=500&h=300&fit=crop',
      title: 'Nidhi Company Registration',
      description: 'What is Nidhi company registration & its process?',
      link: '/services/nidhi-company'
    },
    {
      id: 4,
      image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=500&h=300&fit=crop',
      title: 'Trademark Registration',
      description: 'Protect your brand identity with trademark registration',
      link: '/services/trademark'
    },
    {
      id: 5,
      image: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=500&h=300&fit=crop',
      title: 'GST Registration',
      description: 'Get your GST number quickly with our expert services',
      link: '/services/gst'
    }
  ];

  // Duplicate items for seamless loop
  duplicatedItems: SliderItem[] = [];

  ngOnInit(): void {
    // Duplicate items for infinite scroll effect
    this.duplicatedItems = [...this.items, ...this.items, ...this.items];
  }

  onMouseEnter(): void {
    this.isPaused = true;
  }

  onMouseLeave(): void {
    this.isPaused = false;
  }
}