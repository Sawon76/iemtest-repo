
export enum ExpenseFrequency {
  ONE_TIME = 'One-time',
  DAILY = 'Daily',
  MONTHLY = 'Monthly',
  YEARLY = 'Yearly'
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  frequency: ExpenseFrequency;
  isGenerated?: boolean; // To mark expenses created by automation
  recurringRuleId?: string; // Link back to the rule
}

export interface RecurringTransaction {
  id: string;
  title: string;
  amount: number;
  category: string;
  frequency: ExpenseFrequency;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD (Optional)
  time: string; // HH:MM (24h format)
  isActive: boolean;
  lastGenerated?: string; // Date of last generation
  skippedDates: string[]; // Array of YYYY-MM-DD dates to skip
}

export interface MonthlyStats {
  monthKey: string; // YYYY-MM
  budgetLimit: number;
  totalSpent: number;
  rollover: number;
  balance: number;
}

export enum AppView {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  BUDGET = 'BUDGET',
  ANALYTICS = 'ANALYTICS',
  PROFILE = 'PROFILE'
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  currencySymbol?: string;
}

export interface AppData {
  profile: UserProfile;
  expenses: Expense[];
  monthlyBudgets: Record<string, number>;
  recurring: RecurringTransaction[];
}
