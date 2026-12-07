export interface FamilyHouse {
  id: 'groom' | 'bride';
  roleLabel: string;
  parentsNames: string;
  lineageNote: string;
  hometown: string;
}

export interface WeddingDetails {
  couple: {
    partnerOneFirst: string;
    partnerOneFull: string;
    partnerTwoFirst: string;
    partnerTwoFull: string;
    monogram: string;
    ceremonyTitle: string;
    tagline: string;
  };
  date: {
    iso: string;
    displayDate: string;
    displayTime: string;
    timezoneLabel: string;
    durationHours: number;
  };
  families: {
    blessingHeadline: string;
    blessingVerse: string;
    houses: FamilyHouse[];
  };
  location: {
    venueName: string;
    venueSubtitle: string;
    streetAddress: string;
    cityRegionCountry: string;
    mapQuery: string;
    coordinatesLabel: string;
    receptionNote: string;
    directionsNote: string;
  };
  invitation: {
    salutation: string;
    formalLine: string;
    closingNote: string;
  };
  assets: {
    heroLandscape: string;
    churchPhoto: string;
    botanicalCrest: string;
    invitationCardImage: string;
  };
}

export const WEDDING_DATA: WeddingDetails = {
  couple: {
    partnerOneFirst: 'Jibin',
    partnerOneFull: 'Jibin Philip',
    partnerTwoFirst: 'Anju',
    partnerTwoFull: 'Anju Rosmin Jose',
    monogram: 'J & A',
    ceremonyTitle: 'Holy Matrimony',
    tagline: 'Together with their families in Changanassery, Kerala',
  },
  date: {
    iso: '2027-01-14T11:00:00+05:30',
    displayDate: 'Thursday, January 14, 2027',
    displayTime: '11:00 AM IST',
    timezoneLabel: 'IST',
    durationHours: 4,
  },
  families: {
    blessingHeadline: 'With the blessing of both families',
    blessingVerse:
      'Two families united in faith, gratitude, and joy invite your prayers and presence as Jibin and Anju enter into Holy Matrimony.',
    houses: [
      {
        id: 'groom',
        roleLabel: 'Groom’s Family',
        parentsNames: 'Mr. Philip Thomas & Mrs. Jincy Philip',
        lineageNote: 'S/o Mr. Philip Thomas & Mrs. Jincy Philip',
        hometown: 'Kizhakkekara (H), Changanassery',
      },
      {
        id: 'bride',
        roleLabel: 'Bride’s Family',
        parentsNames: 'Mr. Jose Paul & Late Lovely Joseph',
        lineageNote: 'D/o Mr. Jose Paul & Late Lovely Joseph',
        hometown: 'Chundattu (H), Paingottoor P.O',
      },
    ],
  },
  location: {
    venueName: 'St. Xavier’s Forane Church',
    venueSubtitle: 'Holy Matrimony at 11:00 AM IST',
    streetAddress: 'Thrickodithanam',
    cityRegionCountry: 'Changanassery, Kerala',
    mapQuery: 'St. Xavier’s Forane Church, Thrickodithanam',
    coordinatesLabel: '9.4426° N, 76.5515° E',
    receptionNote: 'Following the ceremony at the Church Parish Hall',
    directionsNote:
      'Reception follows immediately after the Holy Matrimony ceremony at the Church Parish Hall.',
  },
  invitation: {
    salutation: 'Together with their families',
    formalLine: 'request the honor of your presence and blessings at the Holy Matrimony of',
    closingNote: 'Reception: Following the ceremony at the Church Parish Hall.',
  },
  assets: {
    heroLandscape: '/src/assets/images/wedding_hero_landscape_1796636445303.jpg',
    churchPhoto: '/src/assets/images/kerala_church_watercolor_1796638126963.jpg',
    botanicalCrest: '/src/assets/images/wedding_botanical_crest_1796636446099.jpg',
    invitationCardImage: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.30.11_PM_2367cc05.jpeg',
  },
};
