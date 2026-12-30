export type BudgetLine = {
  id: string;
  category: string;
  planned: number;
  spent: number;
};

export const budgetLines: BudgetLine[] = [
  { id: 'venue', category: 'Venue & rentals', planned: 12000, spent: 8400 },
  { id: 'food', category: 'Food & drinks', planned: 9000, spent: 5200 },
  { id: 'photo', category: 'Photography', planned: 4500, spent: 1800 },
  { id: 'style', category: 'Attire & flowers', planned: 4500, spent: 2450 },
];
