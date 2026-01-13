
import React, { useState, useMemo, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { Budget } from './components/Budget';
import { Analytics } from './components/Analytics';
import { ProfileSettings } from './components/ProfileSettings';
import { LoginScreen } from './components/LoginScreen';
import { Toast } from './components/ui/Toast';
import { AppView, Expense, MonthlyStats, UserProfile, RecurringTransaction } from './types';
import { LayoutDashboard, WalletCards, PieChart, User, Loader2 } from 'lucide-react';
import { loadAllData, saveFileToDrive, DriveFileIds } from './services/googleDriveService';

const App: React.FC = () => {
  // App State
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Data State
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [recurringRules, setRecurringRules] = useState<RecurringTransaction[]>([]);
  const [monthlyBudgets, setMonthlyBudgets] = useState<Record<string, number>>({});
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'New User',
    email: '',
    avatarUrl: '',
    currencySymbol: '$'
  });

  // Persistence State
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [fileIds, setFileIds] = useState<DriveFileIds>({});
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Load Preferences on Startup
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('finova_dark_mode');
    const wasLoggedIn = localStorage.getItem('finova_logged_in') === 'true';

    if (savedDarkMode === 'true') {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
    }
    
    if (wasLoggedIn) {
        // We need a fresh token, so we stay on Login screen but we know user was here.
        // We can't auto-login without token.
    }
    
    setIsLoadingInitial(false);
    setCurrentView(AppView.LOGIN);
  }, []);

  const toggleDarkMode = () => {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      localStorage.setItem('finova_dark_mode', String(newMode));
      if (newMode) {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
  };

  const handleSignOut = () => {
      localStorage.removeItem('finova_logged_in');
      setAccessToken(null);
      setIsLoggedIn(false);
      
      setExpenses([]);
      setRecurringRules([]);
      setMonthlyBudgets({});
      setUserProfile({ name: 'New User', email: '', avatarUrl: '', currencySymbol: '$' });
      setFileIds({});
      setLastSync(null);
      
      setCurrentView(AppView.LOGIN);
      setToast({ message: "Signed out successfully", type: 'success' });
  };

  const handleLoginSuccess = (token: string, email: string, name: string) => {
      setAccessToken(token);
      setIsLoggedIn(true);
      localStorage.setItem('finova_logged_in', 'true');
      
      // Init profile with Google info, will be overwritten if Profile.json exists
      setUserProfile(prev => ({ ...prev, email, name }));
      
      // Trigger data load
      loadData(token);
      setCurrentView(AppView.DASHBOARD);
  };

  // --- Logic for Processing Recurring Expenses ---

  const processRecurringTransactions = (
      currentRules: RecurringTransaction[], 
      currentExpenses: Expense[]
  ): { updatedRules: RecurringTransaction[], newExpenses: Expense[], hasChanges: boolean } => {
      let hasChanges = false;
      const newExpenses: Expense[] = [];
      const updatedRules = currentRules.map(rule => {
          if (!rule.isActive) return rule;

          // Helper to create a LOCAL date object from YYYY-MM-DD string
          const parseLocalDate = (dateStr: string) => {
              const [y, m, d] = dateStr.split('-').map(Number);
              return new Date(y, m - 1, d);
          };

          const formatLocalDate = (date: Date) => {
              const y = date.getFullYear();
              const m = String(date.getMonth() + 1).padStart(2, '0');
              const d = String(date.getDate()).padStart(2, '0');
              return `${y}-${m}-${d}`;
          };

          let cursorDate: Date;
          if (rule.lastGenerated) {
               cursorDate = parseLocalDate(rule.lastGenerated);
               if (rule.frequency === 'Daily') cursorDate.setDate(cursorDate.getDate() + 1);
               if (rule.frequency === 'Monthly') cursorDate.setMonth(cursorDate.getMonth() + 1);
               if (rule.frequency === 'Yearly') cursorDate.setFullYear(cursorDate.getFullYear() + 1);
          } else {
               cursorDate = parseLocalDate(rule.startDate);
          }

          const now = new Date();
          const ruleTime = rule.time.split(':').map(Number);
          
          let lastGenDate = rule.lastGenerated;
          let ruleModified = false;
          let safetyCount = 0;
          
          while (safetyCount < 365) {
              const activationTime = new Date(cursorDate);
              activationTime.setHours(ruleTime[0], ruleTime[1], 0, 0);

              if (activationTime > now) break;

              const dateStr = formatLocalDate(cursorDate);

              if (rule.endDate) {
                  const endDateObj = parseLocalDate(rule.endDate);
                  endDateObj.setHours(23, 59, 59, 999);
                  if (activationTime > endDateObj) break;
              }

              if (!rule.skippedDates.includes(dateStr)) {
                  const expenseId = `auto-${rule.id}-${dateStr}`;
                  
                  const exists = currentExpenses.some(e => e.id === expenseId) || newExpenses.some(e => e.id === expenseId);
                  
                  if (!exists) {
                      newExpenses.push({
                          id: expenseId,
                          title: rule.title,
                          amount: rule.amount,
                          category: rule.category,
                          date: dateStr,
                          frequency: rule.frequency,
                          isGenerated: true,
                          recurringRuleId: rule.id
                      });
                      hasChanges = true;
                  }
                  
                  lastGenDate = dateStr;
                  if (lastGenDate !== rule.lastGenerated) {
                      ruleModified = true;
                      hasChanges = true;
                  }
              }

              if (rule.frequency === 'Daily') cursorDate.setDate(cursorDate.getDate() + 1);
              if (rule.frequency === 'Monthly') cursorDate.setMonth(cursorDate.getMonth() + 1);
              if (rule.frequency === 'Yearly') cursorDate.setFullYear(cursorDate.getFullYear() + 1);
              
              safetyCount++;
          }

          if (ruleModified) {
              return { ...rule, lastGenerated: lastGenDate };
          }
          return rule;
      });

      return { updatedRules, newExpenses, hasChanges };
  };

  // --- Data Loading ---

  const loadData = async (token: string) => {
      setIsSyncing(true);
      try {
          const { data, ids } = await loadAllData(token);
          
          let loadedExpenses = data.expenses || [];
          let loadedRules = data.recurring || [];

          setExpenses(loadedExpenses);
          setMonthlyBudgets(data.monthlyBudgets || {});
          
          if (data.profile) {
              setUserProfile(data.profile);
          }
          
          setRecurringRules(loadedRules);
          setFileIds(ids);
          setLastSync(new Date());

          // Process Recurring
          if (loadedRules.length > 0) {
              const result = processRecurringTransactions(loadedRules, loadedExpenses);
              if (result.hasChanges) {
                  if (result.newExpenses.length > 0) {
                      const combinedExpenses = [...loadedExpenses, ...result.newExpenses];
                      setExpenses(combinedExpenses);
                      const expId = await saveFileToDrive('Expense.json', { expenses: combinedExpenses }, token, ids.expense);
                      setFileIds(prev => ({ ...prev, expense: expId }));
                      setToast({ message: `Auto-generated ${result.newExpenses.length} recurring expenses`, type: 'success' });
                  }

                  setRecurringRules(result.updatedRules);
                  const recId = await saveFileToDrive('Recurring.json', { recurring: result.updatedRules }, token, ids.recurring);
                  setFileIds(prev => ({ ...prev, recurring: recId }));
              }
          }

      } catch (error: any) {
          console.error("Load Error", error);
          if (error.message === 'UNAUTHORIZED') {
              setToast({ message: "Session expired. Please sign in again.", type: 'error' });
              setCurrentView(AppView.LOGIN);
          } else {
              setToast({ message: "Failed to load data from Drive.", type: 'error' });
          }
      } finally {
          setIsSyncing(false);
      }
  };

  // --- Savers ---

  const handleError = (e: any) => {
      if (e.message === 'UNAUTHORIZED') {
          setToast({ message: "Session expired. Please sign in again.", type: 'error' });
          setCurrentView(AppView.LOGIN);
      } else {
          setToast({ message: "Failed to save data.", type: 'error' });
      }
      return false;
  };

  const persistExpenses = async (newExpenses: Expense[]): Promise<boolean> => {
      if (!accessToken) return false;
      setIsSyncing(true);
      try {
          const id = await saveFileToDrive('Expense.json', { expenses: newExpenses }, accessToken, fileIds.expense);
          setFileIds(prev => ({ ...prev, expense: id }));
          setLastSync(new Date());
          return true;
      } catch (e) { return handleError(e); } finally { setIsSyncing(false); }
  };

  const persistBudget = async (newBudgets: Record<string, number>): Promise<boolean> => {
      if (!accessToken) return false;
      setIsSyncing(true);
      try {
          const id = await saveFileToDrive('Budget.json', { monthlyBudgets: newBudgets }, accessToken, fileIds.budget);
          setFileIds(prev => ({ ...prev, budget: id }));
          setLastSync(new Date());
          return true;
      } catch (e) { return handleError(e); } finally { setIsSyncing(false); }
  };

  const persistProfile = async (newProfile: UserProfile): Promise<boolean> => {
      if (!accessToken) return false;
      setIsSyncing(true);
      try {
          const id = await saveFileToDrive('Profile.json', { profile: newProfile }, accessToken, fileIds.profile);
          setFileIds(prev => ({ ...prev, profile: id }));
          setLastSync(new Date());
          return true;
      } catch (e) { return handleError(e); } finally { setIsSyncing(false); }
  };

  const persistRecurring = async (newRules: RecurringTransaction[]): Promise<boolean> => {
      if (!accessToken) return false;
      setIsSyncing(true);
      try {
          const id = await saveFileToDrive('Recurring.json', { recurring: newRules }, accessToken, fileIds.recurring);
          setFileIds(prev => ({ ...prev, recurring: id }));
          setLastSync(new Date());
          return true;
      } catch (e) { return handleError(e); } finally { setIsSyncing(false); }
  };

  // --- Logic for Data Calculation ---

  const getMonthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

  const isExpenseInMonth = (expense: Expense, targetDate: Date): boolean => {
    const expDate = new Date(expense.date);
    return expDate.getMonth() === targetDate.getMonth() && expDate.getFullYear() === targetDate.getFullYear();
  };

  const currentMonthStats: MonthlyStats = useMemo(() => {
    let rollover = 0;
    const startYear = expenses.length > 0 ? 
        Math.min(...expenses.map(e => new Date(e.date).getFullYear())) : 
        currentDate.getFullYear();
        
    const startDate = new Date(startYear, 0, 1);
    const itr = new Date(startDate);
    
    while (itr < new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)) {
        const key = getMonthKey(itr);
        const budget = monthlyBudgets[key] || 0;
        let spent = 0;
        expenses.forEach(e => {
            if (isExpenseInMonth(e, itr)) {
                spent += e.amount;
            }
        });
        rollover += (budget - spent);
        itr.setMonth(itr.getMonth() + 1);
    }

    const currentKey = getMonthKey(currentDate);
    const budgetLimit = monthlyBudgets[currentKey] || 0;
    const currentExpenses = expenses.filter(e => isExpenseInMonth(e, currentDate));
    const totalSpent = currentExpenses.reduce((sum, e) => sum + e.amount, 0);

    return {
        monthKey: currentKey,
        budgetLimit,
        rollover,
        totalSpent,
        balance: (budgetLimit + rollover) - totalSpent
    };
  }, [currentDate, expenses, monthlyBudgets]);

  const displayExpenses = useMemo(() => {
      return expenses.filter(e => isExpenseInMonth(e, currentDate))
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [currentDate, expenses]);


  // --- Action Handlers ---

  const handleAddExpense = (data: any, isRecurringRule: boolean) => {
    const safeId = `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    
    if (isRecurringRule) {
        const newRule = { ...data, id: safeId };
        const updatedRules = [...recurringRules, newRule];
        setRecurringRules(updatedRules);
        persistRecurring(updatedRules);
        const result = processRecurringTransactions(updatedRules, expenses);
        if (result.hasChanges) {
             const combined = [...expenses, ...result.newExpenses];
             setExpenses(combined);
             persistExpenses(combined);
             setRecurringRules(result.updatedRules);
             persistRecurring(result.updatedRules);
        } else {
             setToast({ message: 'Recurring rule added', type: 'success' });
        }

    } else {
        const updatedExpenses = [...expenses, { ...data, id: safeId }];
        setExpenses(updatedExpenses);
        persistExpenses(updatedExpenses);
    }
  };

  const handleEditExpense = (updatedExpense: Expense) => {
    const updatedExpenses = expenses.map(e => e.id === updatedExpense.id ? updatedExpense : e);
    setExpenses(updatedExpenses);
    persistExpenses(updatedExpenses);
  };

  const handleDeleteExpense = (id: string) => {
    const previousExpenses = [...expenses];
    const updatedExpenses = expenses.filter(e => e.id !== id);
    setExpenses(updatedExpenses);
    setToast({ message: 'Expense deleted successfully', type: 'success' });
    persistExpenses(updatedExpenses).then((success) => {
        if (!success) setExpenses(previousExpenses);
    });
  };
  
  const handleBulkDeleteExpenses = (ids: string[]) => {
    if (!window.confirm(`Delete ${ids.length} expenses?`)) return;
    const previousExpenses = [...expenses];
    const updatedExpenses = expenses.filter(e => !ids.includes(e.id));
    setExpenses(updatedExpenses);
    setToast({ message: `${ids.length} expenses deleted`, type: 'success' });
    persistExpenses(updatedExpenses).then((success) => {
        if (!success) setExpenses(previousExpenses);
    });
  };

  const handleToggleRecurring = (id: string, currentStatus: boolean) => {
      const updatedRules = recurringRules.map(r => r.id === id ? { ...r, isActive: !currentStatus } : r);
      setRecurringRules(updatedRules);
      persistRecurring(updatedRules);
  };

  const handleSkipRecurring = (id: string, dateToSkip: string) => {
      const updatedRules = recurringRules.map(r => {
          if (r.id === id) {
              return { ...r, skippedDates: [...r.skippedDates, dateToSkip] };
          }
          return r;
      });
      setRecurringRules(updatedRules);
      persistRecurring(updatedRules);
      setToast({ message: `Skipped payment for ${dateToSkip}`, type: 'success' });
  };

  const handleDeleteRecurringRule = (id: string) => {
      if(!window.confirm("Delete this recurring rule? Existing generated expenses will remain.")) return;
      const updatedRules = recurringRules.filter(r => r.id !== id);
      setRecurringRules(updatedRules);
      persistRecurring(updatedRules);
  };

  const handleSetBudget = (amount: number) => {
    const updatedBudgets = {
        ...monthlyBudgets,
        [getMonthKey(currentDate)]: amount
    };
    setMonthlyBudgets(updatedBudgets);
    persistBudget(updatedBudgets);
  };

  const changeMonth = (delta: number) => {
      const newDate = new Date(currentDate);
      newDate.setMonth(newDate.getMonth() + delta);
      setCurrentDate(newDate);
  };

  const handleSaveProfile = (p: UserProfile) => {
      setUserProfile(p);
      persistProfile(p);
      setToast({ message: 'Profile saved', type: 'success' });
  };

  const renderView = () => {
    if (isLoadingInitial) {
        return (
            <div className="flex h-full items-center justify-center pt-40 flex-col gap-4 text-gray-400 dark:text-gray-500">
                <Loader2 className="animate-spin text-finova-main" size={40} />
            </div>
        );
    }

    if (currentView === AppView.LOGIN) {
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    switch (currentView) {
      case AppView.DASHBOARD:
        return (
          <Dashboard 
            stats={currentMonthStats}
            expenses={displayExpenses}
            currentDate={currentDate}
            profile={userProfile}
            recurringRules={recurringRules}
            onPrevMonth={() => changeMonth(-1)}
            onNextMonth={() => changeMonth(1)}
            onAddExpense={handleAddExpense}
            onEditExpense={handleEditExpense}
            onDeleteExpense={handleDeleteExpense}
            onBulkDeleteExpenses={handleBulkDeleteExpenses}
            onToggleRecurring={handleToggleRecurring}
            onSkipRecurring={handleSkipRecurring}
            onDeleteRecurringRule={handleDeleteRecurringRule}
          />
        );
      case AppView.BUDGET:
        return (
          <Budget 
            stats={currentMonthStats}
            currentDate={currentDate}
            onSetBudget={handleSetBudget}
            currencySymbol={userProfile.currencySymbol || '$'}
          />
        );
      case AppView.ANALYTICS:
        return <Analytics expenses={expenses} currentDate={currentDate} />; 
      case AppView.PROFILE:
        return (
            <ProfileSettings 
                profile={userProfile}
                onSaveProfile={handleSaveProfile}
                onSignOut={handleSignOut}
                lastSync={lastSync}
                isSyncing={isSyncing}
                isDarkMode={isDarkMode}
                onToggleDarkMode={toggleDarkMode}
            />
        );
      default:
        return null;
    }
  };

  const NavButton = ({ view, icon: Icon, label }: { view: AppView; icon: any; label: string }) => {
    const isActive = currentView === view;
    return (
      <button 
        onClick={() => setCurrentView(view)}
        className={`flex flex-col items-center gap-1 w-full transition-colors duration-200 ${isActive ? 'text-finova-main dark:text-finova-secondary' : 'text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-300'}`}
      >
        <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
        <span className="text-[10px] font-medium">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-gray-950 font-sans flex justify-center transition-colors">
      <div className="w-full max-w-md bg-[#F6F7FB] dark:bg-gray-950 relative shadow-2xl dark:shadow-black/50 min-h-screen transition-colors">
        <div className={`min-h-screen ${currentView === AppView.LOGIN ? '' : 'pt-8 px-4 pb-28'}`}>
          {renderView()}
        </div>
        {currentView !== AppView.LOGIN && (
            <div className="fixed bottom-0 left-0 right-0 flex justify-center z-50">
                <div className="w-full max-w-md bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-6 py-3 pb-6 flex justify-between items-center shadow-[0_-10px_30px_rgba(0,0,0,0.03)] dark:shadow-black/20 rounded-t-3xl transition-colors">
                    <NavButton view={AppView.DASHBOARD} icon={LayoutDashboard} label="Home" />
                    <NavButton view={AppView.BUDGET} icon={WalletCards} label="Budget" />
                    <NavButton view={AppView.ANALYTICS} icon={PieChart} label="Analytics" />
                    <NavButton view={AppView.PROFILE} icon={User} label="Profile" />
                </div>
            </div>
        )}
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </div>
    </div>
  );
};

export default App;
