
import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { User, Coins, Camera, Moon, Sun, LogOut, CheckCircle, Cloud, HardDrive } from 'lucide-react';
import { Card } from './ui/Card';

interface ProfileSettingsProps {
  profile: UserProfile;
  onSaveProfile: (p: UserProfile) => void;
  onSignOut: () => void;
  lastSync: Date | null;
  isSyncing: boolean;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const CURRENCIES = [
  { label: 'Dollar ($)', symbol: '$' },
  { label: 'Euro (€)', symbol: '€' },
  { label: 'Pound (£)', symbol: '£' },
  { label: 'Rupee (₹)', symbol: '₹' },
  { label: 'Taka (৳)', symbol: '৳' },
  { label: 'Yen (¥)', symbol: '¥' },
  { label: 'Won (₩)', symbol: '₩' },
  { label: 'Ruble (₽)', symbol: '₽' },
  { label: 'Real (R$)', symbol: 'R$' },
  { label: 'Franc (Fr)', symbol: 'Fr' },
];

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ 
  profile, 
  onSaveProfile, 
  onSignOut,
  lastSync,
  isSyncing,
  isDarkMode,
  onToggleDarkMode
}) => {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [avatar, setAvatar] = useState(profile.avatarUrl);
  const [currency, setCurrency] = useState(profile.currencySymbol || '$');
  const [showProfileForm, setShowProfileForm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const avatarUrl = avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=random&size=512`;

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ name, email, avatarUrl: avatar, currencySymbol: currency });
    setShowProfileForm(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        alert("File too large. Please select an image under 5MB.");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const MAX_SIZE = 400;

            if (width > height) {
                if (width > MAX_SIZE) {
                    height *= MAX_SIZE / width;
                    width = MAX_SIZE;
                }
            } else {
                if (height > MAX_SIZE) {
                    width *= MAX_SIZE / height;
                    height = MAX_SIZE;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            setAvatar(dataUrl);
            setShowProfileForm(true);
        };
        img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in px-2">
      <div className="text-center mb-6">
         <div className="relative group mx-auto mb-4 w-24 h-24">
            <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-4 border-white dark:border-gray-800 shadow-lg">
                <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-2 bg-finova-main text-white rounded-full shadow-md hover:bg-finova-main/90 transition-colors z-10"
                title="Upload Photo"
            >
                <Camera size={14} />
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
            />
         </div>

         <h2 className="text-2xl font-bold text-finova-text dark:text-white">{name || 'User'}</h2>
         <div className="flex items-center justify-center gap-2 mt-2">
             <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-yellow-400 animate-pulse' : lastSync ? 'bg-green-500' : 'bg-red-400'}`}></div>
             <p className="text-xs text-finova-textLight dark:text-gray-400">
                {isSyncing ? 'Syncing with Drive...' : lastSync ? `Synced: ${lastSync.toLocaleTimeString()}` : 'Not Connected'}
             </p>
         </div>
      </div>

      <Card className="flex justify-between items-center !p-4">
          <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full text-finova-text dark:text-gray-200">
                  {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
              </div>
              <div>
                  <h4 className="font-semibold text-finova-text dark:text-white">Dark Mode</h4>
                  <p className="text-xs text-finova-textLight dark:text-gray-400">{isDarkMode ? 'On' : 'Off'}</p>
              </div>
          </div>
          <button 
            onClick={onToggleDarkMode}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-finova-main' : 'bg-gray-300'}`}
          >
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
      </Card>

      <Card className={showProfileForm ? 'border-2 border-finova-main/20' : ''}>
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-finova-text dark:text-white flex items-center gap-2">
                <User size={20} className="text-finova-main" /> Account Details
            </h3>
             <button onClick={() => setShowProfileForm(!showProfileForm)} className="text-xs text-finova-main font-medium underline">
                {showProfileForm ? 'Cancel' : 'Edit'}
            </button>
        </div>
        
        {showProfileForm ? (
            <form onSubmit={handleProfileSubmit} className="space-y-3 mt-4 animate-fade-in">
                <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">Display Name</label>
                    <input 
                        className="w-full bg-gray-50 dark:bg-gray-900 rounded-xl p-3 text-finova-text dark:text-white focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                        value={name} onChange={e => setName(e.target.value)} placeholder="Your Name" 
                    />
                </div>
                <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">Email</label>
                    <input 
                        className="w-full bg-gray-50 dark:bg-gray-900 rounded-xl p-3 text-finova-text dark:text-white focus:outline-none focus:ring-2 focus:ring-finova-main/20"
                        value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" 
                        readOnly
                        disabled
                    />
                </div>
                <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">Currency</label>
                    <div className="relative">
                        <Coins size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <select
                            className="w-full bg-gray-50 dark:bg-gray-900 rounded-xl py-3 pl-9 pr-3 text-finova-text dark:text-white focus:outline-none focus:ring-2 focus:ring-finova-main/20 appearance-none"
                            value={currency}
                            onChange={e => setCurrency(e.target.value)}
                        >
                            {CURRENCIES.map(c => (
                                <option key={c.symbol} value={c.symbol}>{c.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <button type="submit" className="w-full bg-finova-text dark:bg-gray-700 text-white py-3 rounded-xl font-medium mt-2 shadow-md">
                    Save Profile
                </button>
            </form>
        ) : (
             <div className="mt-4 space-y-2">
                 <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                     <div className="bg-white dark:bg-gray-800 p-2 rounded-full">
                        <User size={16} className="text-gray-500" />
                     </div>
                     <div>
                         <p className="text-xs text-gray-400">Name</p>
                         <p className="font-medium text-finova-text dark:text-white">{name}</p>
                     </div>
                 </div>
                 <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                     <div className="bg-white dark:bg-gray-800 p-2 rounded-full">
                        <Coins size={16} className="text-gray-500" />
                     </div>
                     <div>
                         <p className="text-xs text-gray-400">Currency</p>
                         <p className="font-medium text-finova-text dark:text-white">{currency}</p>
                     </div>
                 </div>
             </div>
        )}
      </Card>

      <Card>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-finova-text dark:text-white flex items-center gap-2">
                <Cloud size={20} className="text-finova-text dark:text-white" /> Storage
            </h3>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
                 <CheckCircle size={12} /> Active
            </span>
        </div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-300">
                <HardDrive size={20} />
            </div>
            <div>
                <p className="text-sm font-bold text-gray-800 dark:text-white">Google Drive AppData</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Your data is stored in a private, hidden folder in your Google Drive.</p>
            </div>
        </div>
      </Card>
      
      <button 
        onClick={() => {
            if(window.confirm('Sign out? You will need to sign in with Google again to access your data.')) onSignOut();
        }}
        className="w-full flex items-center justify-center gap-2 text-red-500 font-medium py-3 rounded-xl border border-red-100 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
          <LogOut size={18} /> Sign Out
      </button>
    </div>
  );
};
