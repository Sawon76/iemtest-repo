
import React from 'react';
import { RecurringTransaction } from '../types';
import { X, Calendar, Power, SkipForward, Clock, Repeat, ArrowRight, Trash2 } from 'lucide-react';

interface RecurringManagerProps {
  isOpen: boolean;
  onClose: () => void;
  rules: RecurringTransaction[];
  onToggleActive: (id: string, currentStatus: boolean) => void;
  onSkipNext: (id: string, nextDate: string) => void;
  onDeleteRule: (id: string) => void;
  currencySymbol: string;
}

export const RecurringManager: React.FC<RecurringManagerProps> = ({
  isOpen,
  onClose,
  rules,
  onToggleActive,
  onSkipNext,
  onDeleteRule,
  currencySymbol
}) => {
  if (!isOpen) return null;

  // Helper to calculate the next due date based on rule
  const getNextDueDate = (rule: RecurringTransaction): string => {
      if (!rule.isActive) return 'Paused';
      
      const last = rule.lastGenerated ? new Date(rule.lastGenerated) : new Date(rule.startDate);
      // If it hasn't generated yet, check start date
      if (!rule.lastGenerated) {
           // If start date is in future, return start date
           if (new Date(rule.startDate) > new Date()) return rule.startDate;
      }

      let next = new Date(last);
      
      // Calculate next potential date
      // If we just generated today, we want the next interval.
      // If we generated last month, we want this month.
      
      // We need a loop to find the first date in the future that isn't skipped
      const today = new Date();
      today.setHours(0,0,0,0);
      
      let safetyCounter = 0;
      
      // Reset next to startDate if lastGenerated is null, otherwise increment from lastGenerated
      if (!rule.lastGenerated) {
          next = new Date(rule.startDate);
      } else {
         if (rule.frequency === 'Daily') next.setDate(next.getDate() + 1);
         if (rule.frequency === 'Monthly') next.setMonth(next.getMonth() + 1);
         if (rule.frequency === 'Yearly') next.setFullYear(next.getFullYear() + 1);
      }

      while (safetyCounter < 24) { // Look ahead 2 years max
          const dateStr = next.toISOString().split('T')[0];
          
          if (rule.skippedDates.includes(dateStr)) {
               if (rule.frequency === 'Daily') next.setDate(next.getDate() + 1);
               if (rule.frequency === 'Monthly') next.setMonth(next.getMonth() + 1);
               if (rule.frequency === 'Yearly') next.setFullYear(next.getFullYear() + 1);
               safetyCounter++;
               continue;
          }
          
          if (rule.endDate && new Date(dateStr) > new Date(rule.endDate)) {
              return 'Ended';
          }
          
          // Found a valid date
          // If this date is in the past (e.g. app wasn't opened), it's Overdue.
          // Ideally the processor handles the past ones. Here we just show next scheduled.
          return dateStr;
      }
      return 'Future';
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-900 w-full max-w-lg h-[80vh] rounded-3xl p-0 shadow-2xl flex flex-col overflow-hidden">
        
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
            <div>
                <h2 className="text-xl font-bold text-finova-text dark:text-white">Recurring Expenses</h2>
                <p className="text-xs text-gray-500">Manage your subscriptions & automated bills</p>
            </div>
            <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 transition-colors">
                <X size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
            {rules.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60">
                    <Repeat size={48} className="mb-4" />
                    <p>No recurring rules set.</p>
                </div>
            ) : (
                rules.map(rule => {
                    const nextDate = getNextDueDate(rule);
                    const isFinished = nextDate === 'Ended';
                    
                    return (
                        <div key={rule.id} className={`border border-gray-100 dark:border-gray-800 rounded-2xl p-5 ${rule.isActive ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900 opacity-70'} transition-all`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-finova-main flex items-center justify-center">
                                        <Repeat size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-finova-text dark:text-white">{rule.title}</h3>
                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                            {rule.frequency} • {currencySymbol}{rule.amount}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                     <button 
                                        onClick={() => onDeleteRule(rule.id)}
                                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                        title="Delete Rule"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    <button 
                                        onClick={() => onToggleActive(rule.id, rule.isActive)}
                                        className={`w-10 h-6 rounded-full p-1 transition-colors ${rule.isActive ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}
                                        title={rule.isActive ? "Stop" : "Start"}
                                    >
                                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${rule.isActive ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                    </button>
                                </div>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-3 text-sm space-y-2">
                                <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-gray-400" />
                                        <span>Next Payment</span>
                                    </div>
                                    <span className="font-medium">{nextDate}</span>
                                </div>
                                
                                <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-gray-400" />
                                        <span>Time</span>
                                    </div>
                                    <span className="font-medium">{rule.time}</span>
                                </div>

                                {rule.endDate && (
                                     <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
                                        <div className="flex items-center gap-2">
                                            <ArrowRight size={14} className="text-gray-400" />
                                            <span>Ends</span>
                                        </div>
                                        <span className="font-medium">{rule.endDate}</span>
                                    </div>
                                )}
                            </div>
                            
                            {rule.isActive && !isFinished && (
                                <div className="mt-4 flex justify-end">
                                    <button 
                                        onClick={() => onSkipNext(rule.id, nextDate)}
                                        className="flex items-center gap-2 text-xs font-semibold text-orange-500 hover:text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-3 py-2 rounded-lg transition-colors"
                                        title="Skip the specific date shown above"
                                    >
                                        <SkipForward size={14} /> Skip {nextDate}
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
      </div>
    </div>
  );
};
