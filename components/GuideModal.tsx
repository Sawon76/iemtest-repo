
import React, { useState } from 'react';
import { X, ArrowRight, Github, Database, Key, CheckCircle, ExternalLink } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: "Welcome to Private Sync",
      icon: <Github size={48} className="text-finova-main" />,
      content: (
        <div className="space-y-3 text-center">
          <p className="text-gray-600 dark:text-gray-300">
            MY BUDGET stores your financial data directly in your own private GitHub repository.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            This ensures you have 100% ownership and privacy of your data. No third-party servers see your finances.
          </p>
        </div>
      )
    },
    {
      title: "1. Create a Repository",
      icon: <Database size={48} className="text-blue-500" />,
      content: (
        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
          <p>
            Log in to GitHub and create a new repository to store your data.
          </p>
          <ol className="list-decimal text-left space-y-2 pl-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
            <li>Click the <b className="text-black dark:text-white">+</b> icon in the top right and select <b>New repository</b>.</li>
            <li>Name it something like <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded text-finova-main">finova-db</code>.</li>
            <li>Select <b className="text-green-600 font-bold">Private</b> (Important!).</li>
            <li>Click <b>Create repository</b>.</li>
          </ol>
          <a href="https://github.com/new" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-finova-main hover:underline font-medium">
            Go to GitHub <ExternalLink size={12} />
          </a>
        </div>
      )
    },
    {
      title: "2. Generate Access Token",
      icon: <Key size={48} className="text-yellow-500" />,
      content: (
        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
          <p>
            You need a "Personal Access Token (Classic)" to allow this app to save data to your repo.
          </p>
          <ol className="list-decimal text-left space-y-2 pl-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
            <li>Go to <b>Settings</b> (profile menu) → <b>Developer settings</b>.</li>
            <li>Select <b>Personal access tokens</b> → <b>Tokens (classic)</b>.</li>
            <li>Click <b>Generate new token (classic)</b>.</li>
            <li>Give it a Note (e.g., "Budget App").</li>
            <li className="font-bold text-red-500">Check the [x] repo scope box.</li>
            <li>Scroll down and click <b>Generate token</b>.</li>
          </ol>
           <a href="https://github.com/settings/tokens/new?scopes=repo&description=My%20Budget%20App" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-finova-main hover:underline font-medium">
            Shortcut Link <ExternalLink size={12} />
          </a>
        </div>
      )
    },
    {
      title: "3. Connect & Sync",
      icon: <CheckCircle size={48} className="text-green-500" />,
      content: (
        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
          <p>
            Copy the generated token (starts with <code>ghp_</code>) immediately. GitHub won't show it again!
          </p>
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-left space-y-2 border border-gray-100 dark:border-gray-700">
            <p className="font-medium text-finova-text dark:text-white">Enter the details in the app:</p>
            <ul className="list-disc pl-4 space-y-1 text-gray-500 dark:text-gray-400">
              <li><b>Username:</b> Your GitHub username.</li>
              <li><b>Repository:</b> The name you chose (e.g., <code>finova-db</code>).</li>
              <li><b>Token:</b> The key you just copied.</li>
            </ul>
          </div>
          <p className="font-medium text-finova-main text-center pt-2">
            You are ready to go!
          </p>
        </div>
      )
    }
  ];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
             <span className="text-xs font-bold tracking-wider text-gray-400 uppercase">Setup Guide</span>
             <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                 <X size={20} className="text-gray-500" />
             </button>
        </div>

        {/* Content */}
        <div className="p-8 flex-1 overflow-y-auto no-scrollbar">
            <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-2 animate-bounce-slow">
                    {steps[step].icon}
                </div>
                <h2 className="text-2xl font-bold text-finova-text dark:text-white">{steps[step].title}</h2>
                {steps[step].content}
            </div>
        </div>

        {/* Footer Navigation */}
        <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
            <div className="flex gap-1">
                {steps.map((_, i) => (
                    <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-finova-main' : 'bg-gray-300 dark:bg-gray-700'}`} />
                ))}
            </div>
            
            <div className="flex gap-3">
                {step > 0 && (
                    <button 
                        onClick={() => setStep(step - 1)}
                        className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        Back
                    </button>
                )}
                <button 
                    onClick={() => {
                        if (step < steps.length - 1) {
                            setStep(step + 1);
                        } else {
                            onClose();
                        }
                    }}
                    className="px-6 py-2 bg-finova-main text-white text-sm font-medium rounded-lg shadow-md hover:bg-finova-main/90 transition-colors flex items-center gap-2"
                >
                    {step === steps.length - 1 ? 'Finish' : 'Next'} <ArrowRight size={16} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
