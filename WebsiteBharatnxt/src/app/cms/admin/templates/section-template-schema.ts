export type TemplateFieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'media-image'
  | 'media-video'
  | 'url'
  | 'email'
  | 'phone'
  | 'color'
  | 'number'
  | 'select'
  | 'toggle'
  | 'tags';

export interface TemplateFieldDef {
  key: string;
  label: string;
  type: TemplateFieldType;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  maxLength?: number;
  options?: { label: string; value: string }[];
  halfWidth?: boolean;
}

export interface TemplateCollectionDef {
  key: string;
  label: string;
  singularLabel: string;
  minItems?: number;
  fields: TemplateFieldDef[];
  defaultItem: () => Record<string, any>;
}

export interface SectionTypeSchema {
  sectionTypeKey: string;
  fields: TemplateFieldDef[];
  collection?: TemplateCollectionDef;
  supportsGridColumns?: boolean;
  defaultGridColumns?: number;
}

export const TEMPLATE_CATEGORIES: string[] = [
  'Hero',
  'Business',
  'Content',
  'Media',
  'Social Proof',
  'People',
  'Engagement',
  'Navigation',
  'Custom'
];

export const SECTION_TYPE_SCHEMAS: Record<string, SectionTypeSchema> = {
  hero: {
    sectionTypeKey: 'hero',
    fields: [
      { key: 'badgeText', label: 'Eyebrow Badge', type: 'text', placeholder: 'e.g. Trusted by 20,000+ Businesses', maxLength: 120 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Business Setup Made Easy', maxLength: 250 },
      { key: 'highlightWord', label: 'Highlighted Word', type: 'text', placeholder: 'Word inside heading to accent', maxLength: 80 },
      { key: 'subheading', label: 'Subheading', type: 'textarea', placeholder: 'Supporting hero subtitle...', maxLength: 500 },
      { key: 'richText', label: 'Rich Description', type: 'richtext', placeholder: '<p>Additional hero description...</p>' },
      { key: 'imageUrl', label: 'Hero Visual Image', type: 'media-image', placeholder: '/assets/hero-man.png' },
      { key: 'primaryButtonText', label: 'Button Text', type: 'text', placeholder: 'Talk to Expert', maxLength: 80, halfWidth: true },
      { key: 'primaryButtonLink', label: 'Button URL', type: 'url', placeholder: '/contactus', halfWidth: true },
      { key: 'secondaryButtonText', label: 'Secondary Button Text', type: 'text', placeholder: 'View Services', maxLength: 80, halfWidth: true },
      { key: 'secondaryButtonLink', label: 'Secondary Button URL', type: 'url', placeholder: '/services', halfWidth: true }
    ],
    collection: {
      key: 'highlights',
      label: 'Hero Stat Highlights',
      singularLabel: 'Highlight',
      minItems: 0,
      fields: [
        { key: 'value', label: 'Metric Value', type: 'text', required: true, placeholder: '20K+', halfWidth: true },
        { key: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Businesses', halfWidth: true }
      ],
      defaultItem: () => ({ value: '99%', label: 'Satisfaction' })
    }
  },
  about: {
    sectionTypeKey: 'about',
    fields: [
      { key: 'tag', label: 'Tag / Eyebrow', type: 'text', placeholder: 'About Us', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'About Our Company', maxLength: 250 },
      { key: 'subheading', label: 'Subheading', type: 'textarea', placeholder: 'Simplifying your business journey...', maxLength: 500 },
      { key: 'richText', label: 'Story / Description', type: 'richtext', required: true, placeholder: '<p>Share your company story...</p>' },
      { key: 'imageUrl', label: 'Featured Image', type: 'media-image', placeholder: '/assets/about1.jpg', halfWidth: true },
      { key: 'videoUrl', label: 'Optional Video', type: 'media-video', placeholder: '/assets/HomeVideo.mp4', halfWidth: true },
      { key: 'buttonText', label: 'Button Text', type: 'text', placeholder: 'Explore More', maxLength: 80, halfWidth: true },
      { key: 'buttonLink', label: 'Button URL', type: 'url', placeholder: '/aboutus', halfWidth: true }
    ]
  },
  services: {
    sectionTypeKey: 'services',
    supportsGridColumns: true,
    defaultGridColumns: 3,
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Our Services', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Tailored Business Solutions', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'End-to-end registration and growth advisory...', maxLength: 500 }
    ],
    collection: {
      key: 'items',
      label: 'Service Cards',
      singularLabel: 'Service Card',
      minItems: 1,
      fields: [
        { key: 'title', label: 'Service Title', type: 'text', required: true, placeholder: 'Private Limited Registration', halfWidth: true },
        { key: 'icon', label: 'Icon Name', type: 'text', placeholder: 'business', halfWidth: true },
        { key: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Service summary...' },
        { key: 'imageUrl', label: 'Card Image', type: 'media-image', placeholder: '/assets/business1.jpg', halfWidth: true },
        { key: 'link', label: 'Link URL', type: 'url', placeholder: '/privatelimited', halfWidth: true }
      ],
      defaultItem: () => ({
        title: 'New Service',
        description: 'Describe what is included in this service.',
        icon: 'business',
        link: '/contactus',
        imageUrl: '/assets/business1.jpg'
      })
    }
  },
  features: {
    sectionTypeKey: 'features',
    supportsGridColumns: true,
    defaultGridColumns: 2,
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Why Choose Us', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Why Choose Our Platform', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Key value propositions...', maxLength: 500 }
    ],
    collection: {
      key: 'items',
      label: 'Feature Highlights',
      singularLabel: 'Feature',
      minItems: 1,
      fields: [
        { key: 'title', label: 'Title', type: 'text', required: true, placeholder: 'Tailored Solutions', halfWidth: true },
        { key: 'icon', label: 'Icon Name', type: 'text', placeholder: 'verified', halfWidth: true },
        { key: 'description', label: 'Description', type: 'textarea', required: true, placeholder: 'Explain the benefit...' }
      ],
      defaultItem: () => ({ title: 'Key Feature', description: 'Describe how this benefits customers.', icon: 'stars' })
    }
  },
  gallery: {
    sectionTypeKey: 'gallery',
    supportsGridColumns: true,
    defaultGridColumns: 4,
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Gallery', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Image Gallery', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Moments from events and workspace...', maxLength: 500 },
      {
        key: 'aspectRatio',
        label: 'Image Aspect Ratio',
        type: 'select',
        halfWidth: true,
        options: [
          { label: 'Landscape (16:10)', value: '16 / 10' },
          { label: 'Widescreen (16:9)', value: '16 / 9' },
          { label: 'Classic (4:3)', value: '4 / 3' },
          { label: 'Square (1:1)', value: '1 / 1' },
          { label: 'Portrait (3:4)', value: '3 / 4' }
        ]
      },
      {
        key: 'hoverEffect',
        label: 'Hover Effect',
        type: 'select',
        halfWidth: true,
        options: [
          { label: 'Smooth Zoom', value: 'zoom' },
          { label: 'Card Lift', value: 'lift' },
          { label: 'Grayscale to Color', value: 'grayscale' },
          { label: 'None', value: 'none' }
        ]
      }
    ],
    collection: {
      key: 'images',
      label: 'Gallery Images',
      singularLabel: 'Image',
      minItems: 1,
      fields: [
        { key: 'url', label: 'Image Asset', type: 'media-image', required: true, placeholder: '/assets/business1.jpg' },
        { key: 'caption', label: 'Caption', type: 'text', placeholder: 'Image caption', halfWidth: true },
        { key: 'alt', label: 'Alt Text', type: 'text', placeholder: 'Accessible description', halfWidth: true }
      ],
      defaultItem: () => ({ url: '/assets/business1.jpg', caption: 'Gallery Item', alt: 'Gallery image' })
    }
  },
  video: {
    sectionTypeKey: 'video',
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Watch Story', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'See How We Empower MSMEs', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'A closer look at our workflow...', maxLength: 500 },
      { key: 'videoUrl', label: 'Video URL', type: 'media-video', required: true, placeholder: '/assets/AboutUs.mp4', halfWidth: true },
      { key: 'posterUrl', label: 'Poster Thumbnail', type: 'media-image', placeholder: '/assets/about-banner.jpg', halfWidth: true },
      { key: 'autoplay', label: 'Autoplay Video', type: 'toggle', halfWidth: true },
      { key: 'muted', label: 'Muted by Default', type: 'toggle', halfWidth: true },
      { key: 'loop', label: 'Loop Playback', type: 'toggle', halfWidth: true },
      { key: 'controls', label: 'Show Player Controls', type: 'toggle', halfWidth: true }
    ]
  },
  testimonials: {
    sectionTypeKey: 'testimonials',
    supportsGridColumns: true,
    defaultGridColumns: 3,
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Client Stories', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'What People Say About Us', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Trusted by founders across India', maxLength: 500 }
    ],
    collection: {
      key: 'items',
      label: 'Testimonials',
      singularLabel: 'Testimonial',
      minItems: 1,
      fields: [
        { key: 'author', label: 'Author Name', type: 'text', required: true, placeholder: 'Priya Mehta', halfWidth: true },
        { key: 'role', label: 'Role / Company', type: 'text', placeholder: 'Founder, FinServe', halfWidth: true },
        { key: 'quote', label: 'Quote', type: 'textarea', required: true, placeholder: 'Share client feedback...' },
        { key: 'avatarUrl', label: 'Avatar Image', type: 'media-image', placeholder: '/assets/Emp1.jpg', halfWidth: true },
        { key: 'rating', label: 'Rating (1-5)', type: 'number', placeholder: '5', halfWidth: true }
      ],
      defaultItem: () => ({ author: 'Client Name', role: 'Founder', quote: 'Outstanding advisory and fast execution.', rating: 5, avatarUrl: '/assets/Emp1.jpg' })
    }
  },
  statistics: {
    sectionTypeKey: 'statistics',
    supportsGridColumns: true,
    defaultGridColumns: 3,
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Our Impact in Numbers', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Milestones achieved together...', maxLength: 500 }
    ],
    collection: {
      key: 'items',
      label: 'Statistic Counters',
      singularLabel: 'Stat',
      minItems: 1,
      fields: [
        { key: 'value', label: 'Value', type: 'text', required: true, placeholder: '5,000+', halfWidth: true },
        { key: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Projects Completed', halfWidth: true },
        { key: 'subLabel', label: 'Sub-label', type: 'text', placeholder: 'Optional note', halfWidth: true },
        { key: 'accentColor', label: 'Accent Color', type: 'color', placeholder: '#3a1c91', halfWidth: true }
      ],
      defaultItem: () => ({ value: '100+', label: 'New Milestone', subLabel: '', accentColor: '#3a1c91' })
    }
  },
  team: {
    sectionTypeKey: 'team',
    supportsGridColumns: true,
    defaultGridColumns: 4,
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Our Team', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Meet Our Experts', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Dedicated advisors driving founder success', maxLength: 500 }
    ],
    collection: {
      key: 'members',
      label: 'Team Members',
      singularLabel: 'Member',
      minItems: 1,
      fields: [
        { key: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Mishal Bhatia', halfWidth: true },
        { key: 'role', label: 'Role / Title', type: 'text', required: true, placeholder: 'Managing Director', halfWidth: true },
        { key: 'bio', label: 'Short Bio', type: 'textarea', placeholder: 'Experience and expertise...' },
        { key: 'photoUrl', label: 'Photo', type: 'media-image', placeholder: '/assets/mishal-bhatia.jpg' }
      ],
      defaultItem: () => ({ name: 'Team Member', role: 'Advisor', bio: 'Specialist in startup and MSME consulting.', photoUrl: '/assets/mishal-bhatia.jpg' })
    }
  },
  pricing: {
    sectionTypeKey: 'pricing',
    supportsGridColumns: true,
    defaultGridColumns: 3,
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Pricing', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Transparent Consulting Plans', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Choose a package tailored to your stage', maxLength: 500 }
    ],
    collection: {
      key: 'plans',
      label: 'Pricing Plans',
      singularLabel: 'Plan',
      minItems: 1,
      fields: [
        { key: 'name', label: 'Plan Name', type: 'text', required: true, placeholder: 'Growth Pro', halfWidth: true },
        { key: 'price', label: 'Price', type: 'text', required: true, placeholder: '₹11,999', halfWidth: true },
        { key: 'period', label: 'Billing Period', type: 'text', placeholder: 'one-time', halfWidth: true },
        { key: 'badge', label: 'Badge Text', type: 'text', placeholder: 'Most Popular', halfWidth: true },
        { key: 'ctaText', label: 'CTA Text', type: 'text', placeholder: 'Choose Plan', halfWidth: true },
        { key: 'ctaLink', label: 'CTA URL', type: 'url', placeholder: '/contactus', halfWidth: true },
        { key: 'highlighted', label: 'Highlight Plan', type: 'toggle' },
        { key: 'features', label: 'Included Features (one per line)', type: 'tags', placeholder: 'Name Approval\nGST Filing\nDedicated Advisor' }
      ],
      defaultItem: () => ({
        name: 'Standard Plan',
        price: '₹7,999',
        period: 'one-time',
        badge: '',
        highlighted: false,
        ctaText: 'Get Started',
        ctaLink: '/contactus',
        features: ['Consultation Call', 'Document Review', 'Filing Support']
      })
    }
  },
  faq: {
    sectionTypeKey: 'faq',
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'FAQs', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Frequently Asked Questions', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Clear answers to common questions', maxLength: 500 }
    ],
    collection: {
      key: 'items',
      label: 'FAQ Items',
      singularLabel: 'Question',
      minItems: 1,
      fields: [
        { key: 'question', label: 'Question', type: 'text', required: true, placeholder: 'How long does registration take?' },
        { key: 'answer', label: 'Answer', type: 'textarea', required: true, placeholder: 'Provide a clear, concise answer...' }
      ],
      defaultItem: () => ({ question: 'New Question?', answer: 'Provide answer details here.' })
    }
  },
  contact: {
    sectionTypeKey: 'contact',
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Get In Touch', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Have Questions? Write To Us', maxLength: 250 },
      { key: 'subheading', label: 'Description', type: 'textarea', placeholder: 'Our team responds within 1 business day', maxLength: 500 },
      { key: 'enableEmailContact', label: 'Require Contact Email', type: 'toggle' },
      { key: 'email', label: 'Contact Email', type: 'email', placeholder: 'info@bharatnxtwave.com', halfWidth: true },
      { key: 'phone', label: 'Phone Number', type: 'phone', placeholder: '+91-8595555756', halfWidth: true },
      { key: 'address', label: 'Office Address', type: 'textarea', placeholder: 'Full office address...' },
      { key: 'submitButtonText', label: 'Submit Button Text', type: 'text', placeholder: 'Send Inquiry', halfWidth: true },
      { key: 'imageUrl', label: 'Office Image', type: 'media-image', placeholder: '/assets/Footer Image.jpg', halfWidth: true }
    ]
  },
  header: {
    sectionTypeKey: 'header',
    fields: [
      { key: 'badgeText', label: 'Badge Text', type: 'text', placeholder: 'Trusted Advisory', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', required: true, placeholder: 'Welcome to Bharat NXT Wave', maxLength: 250 },
      { key: 'subheading', label: 'Subheading', type: 'textarea', placeholder: 'Platform tagline...', maxLength: 500 },
      { key: 'ctaText', label: 'CTA Button Text', type: 'text', placeholder: 'Get Started', maxLength: 80, halfWidth: true },
      { key: 'ctaLink', label: 'CTA Button URL', type: 'url', placeholder: '/contactus', halfWidth: true },
      { key: 'logoUrl', label: 'Logo Image', type: 'media-image', placeholder: '/assets/logo.jpg' }
    ]
  },
  footer: {
    sectionTypeKey: 'footer',
    fields: [
      { key: 'brandName', label: 'Brand Name', type: 'text', required: true, placeholder: 'BHARAT NXT WAVE', maxLength: 150 },
      { key: 'tagline', label: 'Tagline', type: 'textarea', placeholder: 'Empowering startups and MSMEs across India...', maxLength: 300 },
      { key: 'phone', label: 'Phone', type: 'phone', placeholder: '+91-8595555756', halfWidth: true },
      { key: 'email', label: 'Email', type: 'email', placeholder: 'info@bharatnxtwave.com', halfWidth: true },
      { key: 'copyright', label: 'Copyright Notice', type: 'text', placeholder: '© 2026 Bharat NXT Wave. All rights reserved.', maxLength: 200 }
    ]
  },
  custom: {
    sectionTypeKey: 'custom',
    fields: [
      { key: 'tag', label: 'Section Tag', type: 'text', placeholder: 'Custom Block', maxLength: 100 },
      { key: 'heading', label: 'Heading', type: 'text', placeholder: 'Custom Content Section', maxLength: 250 },
      { key: 'subheading', label: 'Subheading', type: 'textarea', placeholder: 'Supporting summary...', maxLength: 500 },
      { key: 'richText', label: 'Rich HTML Content', type: 'richtext', required: true, placeholder: '<p>Enter formatted HTML content...</p>' },
      { key: 'imageUrl', label: 'Image Asset', type: 'media-image', placeholder: '/assets/building-modern.jpg' },
      { key: 'buttonText', label: 'Button Text', type: 'text', placeholder: 'Learn More', maxLength: 80, halfWidth: true },
      { key: 'buttonLink', label: 'Button URL', type: 'url', placeholder: '/aboutus', halfWidth: true }
    ]
  }
};

export function getSectionSchema(sectionTypeKey: string): SectionTypeSchema {
  const key = (sectionTypeKey || 'custom').trim().toLowerCase();
  return SECTION_TYPE_SCHEMAS[key] ?? SECTION_TYPE_SCHEMAS['custom'];
}
