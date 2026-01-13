
import React, { useState, useEffect } from 'react';
import { Loader2, ShieldCheck, PieChart, Wallet } from 'lucide-react';
import { getGoogleUserInfo } from '../services/googleDriveService';

interface LoginScreenProps {
  onLoginSuccess: (accessToken: string, email: string, name: string) => void;
}

declare const google: any;

const GOOGLE_CLIENT_ID = '997966467422-6l66bj73qblrg52mp7lfk2upn8nhddd0.apps.googleusercontent.com';

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [tokenClient, setTokenClient] = useState<any>(null);

  useEffect(() => {
    if (typeof google !== 'undefined') {
      try {
        const client = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
          callback: async (tokenResponse: any) => {
             if (tokenResponse && tokenResponse.access_token) {
                 await handleAuthSuccess(tokenResponse.access_token);
             }
          },
        });
        setTokenClient(client);
      } catch (err) {
        console.error("Google Init Error", err);
      }
    }
  }, []);

  const handleGoogleClick = () => {
      if (tokenClient) {
          tokenClient.requestAccessToken();
      } else {
          alert("Google Sign-In script not loaded yet. Please check your internet connection.");
      }
  };

  const handleAuthSuccess = async (token: string) => {
      setIsLoading(true);
      try {
          const userInfo = await getGoogleUserInfo(token);
          onLoginSuccess(token, userInfo.email, userInfo.name);
      } catch (error) {
          console.error("Login Failed", error);
          alert("Failed to sign in. Please try again.");
          setIsLoading(false);
      }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-finova-main/20 to-transparent -z-10"></div>
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

        <div className="w-full max-w-md space-y-8 animate-fade-in-up">
            {/* Header */}
            <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-finova-main rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6 transform rotate-3">
                    <span className="text-4xl text-white font-bold">M</span>
                </div>
                <h1 className="text-3xl font-bold text-finova-text dark:text-white">MY BUDGET</h1>
                <p className="text-finova-textLight dark:text-gray-400">Secure. Private. Intelligent.</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl shadow-indigo-100 dark:shadow-none border border-white dark:border-gray-700">
                
                {isLoading ? (
                     <div className="flex flex-col items-center justify-center py-8 gap-4">
                        <Loader2 size={40} className="text-finova-main animate-spin" />
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Accessing secure storage...</p>
                    </div>
                ) : (
                    <>
                    <div className="text-center mb-8">
                        <h2 className="text-lg font-semibold text-finova-text dark:text-white">Welcome Back</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Sign in to sync your data with Google Drive</p>
                    </div>

                    <button 
                        onClick={handleGoogleClick}
                        className="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-white font-medium py-4 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 mb-6 shadow-sm relative overflow-hidden group active:scale-95"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26-.19-.58z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        <span>Continue with Google</span>
                    </button>
                    
                    <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400">
                        <ShieldCheck size={12} />
                        <span>Data stored in your private Google Drive</span>
                    </div>
                    </>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto opacity-70">
                <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-2xl flex flex-col items-center text-center gap-2">
                    <PieChart size={24} className="text-finova-main" />
                    <span className="text-xs font-medium dark:text-gray-300">Smart Analytics</span>
                </div>
                 <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-2xl flex flex-col items-center text-center gap-2">
                    <Wallet size={24} className="text-finova-accent" />
                    <span className="text-xs font-medium dark:text-gray-300">Expense Tracking</span>
                </div>
            </div>
        </div>
    </div>
  );
};
