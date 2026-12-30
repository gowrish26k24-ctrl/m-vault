export type Guest = {
  id: string;
  name: string;
  group: string;
  rsvp: 'Accepted' | 'Pending' | 'Declined';
};

export const demoGuests: Guest[] = [
  { id: '1', name: 'Olivia Bennett', group: 'Family', rsvp: 'Accepted' },
  { id: '2', name: 'Noah Bennett', group: 'Family', rsvp: 'Accepted' },
  { id: '3', name: 'Sophie Chen', group: 'College friends', rsvp: 'Pending' },
  { id: '4', name: 'Ethan Brooks', group: 'Work friends', rsvp: 'Pending' },
  { id: '5', name: 'Grace Patel', group: 'Family', rsvp: 'Declined' },
  { id: '6', name: 'Lucas Morgan', group: 'College friends', rsvp: 'Accepted' },
];
