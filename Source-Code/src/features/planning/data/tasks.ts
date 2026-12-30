import type { Task } from '@/components/ui/TaskRow';

export const initialTasks: Task[] = [
  { id: 'venue', title: 'Confirm ceremony venue', category: 'Venue', due: 'Due this week', completed: false },
  { id: 'photographer', title: 'Choose a photographer', category: 'Vendors', due: 'Due this week', completed: false },
  { id: 'guest-list', title: 'Review the guest list', category: 'Guests', due: 'Due Oct 28', completed: true },
  { id: 'colors', title: 'Decide on the color palette', category: 'Style', due: 'Completed', completed: true },
  { id: 'menu', title: 'Schedule a menu tasting', category: 'Catering', due: 'Due Nov 4', completed: false },
];
