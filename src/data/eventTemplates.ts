/**
 * Event Templates for DANZ
 * Pre-configured templates for different types of dance events
 */

export interface EventTemplate {
  id: string;
  name: string;
  emoji: string;
  description: string;
  category: 'popular' | 'community' | 'professional' | 'seasonal';
  isPremium?: boolean;
  data: {
    title: string;
    category: 'class' | 'ecstatic' | 'workshop' | 'social' | 'competition';
    description: string;
    danceStyle: string;
    duration: number; // in minutes
    capacity: string;
    price: string;
    currency: 'USD' | 'DANZ';
    danzRewardPercentage: number;
    earlyBirdDiscount: boolean;
    earlyBirdPrice: string;
    requirements: string;
    whatToBring: string;
    defaultTime?: string; // suggested time
    recurrence?: 'none' | 'daily' | 'weekly' | 'monthly';
  };
}

export const eventTemplates: EventTemplate[] = [
  // ============================================================================
  // Popular Templates
  // ============================================================================
  {
    id: 'ecstatic-dance-journey',
    name: 'Ecstatic Dance Journey',
    emoji: '🌊',
    description: 'Free-form movement meditation with live DJ',
    category: 'popular',
    data: {
      title: 'Ecstatic Dance Journey',
      category: 'ecstatic',
      description: `Join us for a transformative dance journey where movement becomes meditation. No choreography, no judgments, just pure expression.

🎵 Live DJ mixing world music, electronic beats, and organic sounds
🌟 Opening circle to set intentions
💃 90 minutes of free-form dancing
🧘 Closing circle for integration

This is a substance-free, talk-free dance space. Come as you are, move how you feel.`,
      danceStyle: 'Ecstatic Dance',
      duration: 120,
      capacity: '50',
      price: '20',
      currency: 'USD',
      danzRewardPercentage: 15,
      earlyBirdDiscount: true,
      earlyBirdPrice: '15',
      requirements: 'No dance experience needed. Just bring an open heart and willingness to move.',
      whatToBring: 'Water bottle, comfortable clothes you can move in, optional yoga mat for opening/closing circle',
      defaultTime: '19:00',
      recurrence: 'weekly',
    },
  },
  {
    id: 'hip-hop-fundamentals',
    name: 'Hip-Hop Fundamentals Class',
    emoji: '🎤',
    description: 'Learn the basics of hip-hop dance culture',
    category: 'popular',
    data: {
      title: 'Hip-Hop Fundamentals',
      category: 'class',
      description: `Master the foundations of hip-hop dance in this high-energy class!

What we'll cover:
✨ Basic grooves and bounces
🔥 Classic hip-hop moves (running man, cabbage patch, etc.)
💪 Freestyle techniques
🎵 Musicality and rhythm

Perfect for beginners or anyone wanting to strengthen their foundation.`,
      danceStyle: 'Hip-Hop',
      duration: 60,
      capacity: '25',
      price: '15',
      currency: 'USD',
      danzRewardPercentage: 10,
      earlyBirdDiscount: false,
      earlyBirdPrice: '',
      requirements: 'All levels welcome! No experience necessary.',
      whatToBring: 'Sneakers, water bottle, towel, positive vibes',
      defaultTime: '18:30',
      recurrence: 'weekly',
    },
  },
  {
    id: 'salsa-social-night',
    name: 'Salsa Social Night',
    emoji: '💃',
    description: 'Social dancing with mini-lesson',
    category: 'popular',
    data: {
      title: 'Salsa Social Night',
      category: 'social',
      description: `Heat up your evening with our Salsa Social!

🕺 7:00 PM - Beginner-friendly lesson
💃 8:00 PM - Social dancing until late
🎵 DJ playing the best salsa, bachata, and Latin hits
🍹 Bar available (not included in price)

No partner? No problem! We rotate partners during the lesson.`,
      danceStyle: 'Salsa',
      duration: 180,
      capacity: '80',
      price: '10',
      currency: 'USD',
      danzRewardPercentage: 20,
      earlyBirdDiscount: true,
      earlyBirdPrice: '8',
      requirements: 'All levels welcome. Singles and couples both encouraged!',
      whatToBring: 'Dance shoes or comfortable shoes with smooth soles, water',
      defaultTime: '19:00',
      recurrence: 'weekly',
    },
  },

  // ============================================================================
  // Community Templates
  // ============================================================================
  {
    id: 'morning-movement-medicine',
    name: 'Morning Movement Medicine',
    emoji: '🌅',
    description: 'Start your day with conscious movement',
    category: 'community',
    data: {
      title: 'Morning Movement Medicine',
      category: 'class',
      description: `Wake up your body and soul with gentle, conscious movement.

☀️ Gentle warm-up and stretching
🌿 Somatic movement practices
💫 Free-flow dance
🧘 Meditation and grounding

A beautiful way to set intentions for your day and connect with community.`,
      danceStyle: 'Movement Meditation',
      duration: 60,
      capacity: '20',
      price: '12',
      currency: 'USD',
      danzRewardPercentage: 25,
      earlyBirdDiscount: false,
      earlyBirdPrice: '',
      requirements: 'Suitable for all bodies and abilities',
      whatToBring: 'Yoga mat, water, journal (optional)',
      defaultTime: '07:00',
      recurrence: 'daily',
    },
  },
  {
    id: 'contact-improv-jam',
    name: 'Contact Improv Jam',
    emoji: '🤝',
    description: 'Explore shared weight and momentum',
    category: 'community',
    data: {
      title: 'Contact Improvisation Jam',
      category: 'social',
      description: `Explore the art of shared weight, momentum, and spontaneous partnering.

🤸 Warm-up exercises
🤝 Basic contact principles review
💫 Open jam session
🌟 Cool-down and sharing circle

A safe, inclusive space for movement exploration.`,
      danceStyle: 'Contact Improv',
      duration: 120,
      capacity: '30',
      price: '5',
      currency: 'DANZ',
      danzRewardPercentage: 30,
      earlyBirdDiscount: false,
      earlyBirdPrice: '',
      requirements: 'Some movement experience helpful but not required',
      whatToBring: 'Comfortable clothes, water, knee pads (optional)',
      defaultTime: '14:00',
      recurrence: 'weekly',
    },
  },
  {
    id: 'kids-dance-party',
    name: 'Kids Dance Party',
    emoji: '🎈',
    description: 'Fun movement class for children',
    category: 'community',
    data: {
      title: 'Kids Dance Party (Ages 5-10)',
      category: 'class',
      description: `Let your little ones express themselves through movement!

🎮 Dance games and activities
🎵 Popular kids' songs and Disney hits
🌈 Creative movement exercises
🏆 Fun challenges and prizes

Parent participation optional but encouraged!`,
      danceStyle: 'Kids Dance',
      duration: 45,
      capacity: '15',
      price: '8',
      currency: 'USD',
      danzRewardPercentage: 15,
      earlyBirdDiscount: false,
      earlyBirdPrice: '',
      requirements: 'Ages 5-10. Parents/guardians must stay on premises.',
      whatToBring: 'Comfortable clothes, water bottle, socks or soft shoes',
      defaultTime: '16:00',
      recurrence: 'weekly',
    },
  },

  // ============================================================================
  // Professional Templates
  // ============================================================================
  {
    id: 'choreography-intensive',
    name: 'Choreography Intensive',
    emoji: '🎭',
    description: 'Learn and master a full routine',
    category: 'professional',
    isPremium: true,
    data: {
      title: 'Choreography Intensive Workshop',
      category: 'workshop',
      description: `Deep dive into a professional choreography piece.

📹 Video recording allowed for personal practice
🎯 Detailed breakdown of each section
💡 Performance quality and stage presence
🎬 Final video shoot (optional)

Limited spots for personalized attention.`,
      danceStyle: 'Contemporary',
      duration: 180,
      capacity: '12',
      price: '45',
      currency: 'USD',
      danzRewardPercentage: 10,
      earlyBirdDiscount: true,
      earlyBirdPrice: '35',
      requirements: 'Intermediate/Advanced level. Previous dance experience required.',
      whatToBring: 'Multiple water bottles, towel, snacks, camera/phone for recording',
      defaultTime: '13:00',
      recurrence: 'none',
    },
  },
  {
    id: 'teacher-training',
    name: 'Dance Teacher Training',
    emoji: '👨‍🏫',
    description: 'Certification program for instructors',
    category: 'professional',
    isPremium: true,
    data: {
      title: 'Dance Teacher Training Module',
      category: 'workshop',
      description: `Comprehensive training for aspiring dance instructors.

📚 Teaching methodology
🎯 Class planning and structure
👥 Student psychology and motivation
🏥 Injury prevention and safety
📜 Certification upon completion

Part of our 200-hour teacher training program.`,
      danceStyle: 'Multi-Style',
      duration: 480,
      capacity: '10',
      price: '150',
      currency: 'USD',
      danzRewardPercentage: 5,
      earlyBirdDiscount: true,
      earlyBirdPrice: '120',
      requirements: 'Minimum 2 years dance experience. Application required.',
      whatToBring: 'Notebook, comfortable clothes for movement and observation, lunch',
      defaultTime: '09:00',
      recurrence: 'monthly',
    },
  },
  {
    id: 'competition-prep',
    name: 'Competition Prep Session',
    emoji: '🏆',
    description: 'Prepare for dance competitions',
    category: 'professional',
    data: {
      title: 'Competition Prep & Mock Battle',
      category: 'competition',
      description: `Get competition-ready with intensive training and mock battles.

🔥 Battle strategies and tactics
⚡ Stamina and endurance training
🎤 Stage presence and crowd work
👑 Mock battles with feedback

Judged by experienced battle champions.`,
      danceStyle: 'Breakdancing',
      duration: 120,
      capacity: '20',
      price: '25',
      currency: 'USD',
      danzRewardPercentage: 15,
      earlyBirdDiscount: false,
      earlyBirdPrice: '',
      requirements: 'Intermediate to advanced breakers only',
      whatToBring: 'Battle outfit, extra clothes, protective gear, water',
      defaultTime: '15:00',
      recurrence: 'weekly',
    },
  },

  // ============================================================================
  // Seasonal Templates
  // ============================================================================
  {
    id: 'summer-sunset-groove',
    name: 'Summer Sunset Groove',
    emoji: '🌅',
    description: 'Outdoor dance session at golden hour',
    category: 'seasonal',
    data: {
      title: 'Sunset Beach Dance Session',
      category: 'social',
      description: `Dance as the sun sets over the ocean!

🌅 Golden hour vibes
🏖️ Beach location
🎵 Tropical house and summer hits
🥥 Coconut water provided

Barefoot dancing on the sand - pure summer magic!`,
      danceStyle: 'Afrobeat',
      duration: 90,
      capacity: '100',
      price: '15',
      currency: 'USD',
      danzRewardPercentage: 20,
      earlyBirdDiscount: true,
      earlyBirdPrice: '10',
      requirements: 'All levels, all ages welcome',
      whatToBring: 'Beach towel, sunscreen, water, layers for when sun sets',
      defaultTime: '18:30',
      recurrence: 'weekly',
    },
  },
  {
    id: 'halloween-thriller',
    name: 'Halloween Thriller Workshop',
    emoji: '🎃',
    description: 'Learn the iconic Thriller dance',
    category: 'seasonal',
    data: {
      title: 'Halloween Thriller Flash Mob Workshop',
      category: 'workshop',
      description: `Learn the complete Thriller choreography for Halloween!

🧟 Full Thriller routine breakdown
🎃 Zombie character work
👻 Costume contest with prizes
📹 Flash mob video shoot

Join the worldwide Thriller flash mob tradition!`,
      danceStyle: 'Jazz',
      duration: 120,
      capacity: '40',
      price: '20',
      currency: 'USD',
      danzRewardPercentage: 25,
      earlyBirdDiscount: true,
      earlyBirdPrice: '15',
      requirements: 'All levels welcome! Costume encouraged but not required.',
      whatToBring: 'Zombie costume (optional), water, camera for recording',
      defaultTime: '19:00',
      recurrence: 'none',
    },
  },
  {
    id: 'new-year-intention',
    name: 'New Year Intention Dance',
    emoji: '✨',
    description: 'Set intentions through movement',
    category: 'seasonal',
    data: {
      title: 'New Year Intention Setting Dance',
      category: 'ecstatic',
      description: `Dance your way into the new year with intention and purpose!

✨ Reflection on the past year
🎯 Setting intentions for the new year
💃 Ecstatic dance journey
🥂 Mocktail celebration

A meaningful way to transition into your best year yet!`,
      danceStyle: 'Ecstatic Dance',
      duration: 150,
      capacity: '60',
      price: '30',
      currency: 'USD',
      danzRewardPercentage: 30,
      earlyBirdDiscount: true,
      earlyBirdPrice: '25',
      requirements: 'Open to all. Come with an open heart.',
      whatToBring: 'Journal, water, comfortable clothes, something gold/sparkly to wear',
      defaultTime: '20:00',
      recurrence: 'none',
    },
  },
  {
    id: 'valentines-partner',
    name: "Valentine's Partner Dance",
    emoji: '❤️',
    description: 'Romantic partner dance class',
    category: 'seasonal',
    data: {
      title: "Valentine's Couples Dance Class",
      category: 'class',
      description: `Learn romantic partner dancing with your special someone!

❤️ Basic partner dance fundamentals
🌹 3 romantic dance styles (slow dance, rumba, waltz)
🕯️ Candlelit ambiance
🍫 Chocolate and champagne included

No experience necessary - just bring your partner and enjoy!`,
      danceStyle: 'Ballroom',
      duration: 90,
      capacity: '20',
      price: '60',
      currency: 'USD',
      danzRewardPercentage: 15,
      earlyBirdDiscount: true,
      earlyBirdPrice: '50',
      requirements: 'Couples only. No dance experience needed.',
      whatToBring: 'Dress shoes or dance shoes, elegant attire encouraged',
      defaultTime: '19:30',
      recurrence: 'none',
    },
  },
];

/**
 * Get templates by category
 */
export const getTemplatesByCategory = (category: EventTemplate['category']): EventTemplate[] => {
  return eventTemplates.filter(template => template.category === category);
};

/**
 * Get a specific template by ID
 */
export const getTemplateById = (id: string): EventTemplate | undefined => {
  return eventTemplates.find(template => template.id === id);
};

/**
 * Get free templates (non-premium)
 */
export const getFreeTemplates = (): EventTemplate[] => {
  return eventTemplates.filter(template => !template.isPremium);
};

/**
 * Get premium templates
 */
export const getPremiumTemplates = (): EventTemplate[] => {
  return eventTemplates.filter(template => template.isPremium);
};