import { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID } from '../utils/api';
import { useAuth } from '../context/AuthContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              width?: number;
              text?: string;
              shape?: string;
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onSuccess?: () => void;
  onError?: (msg: string) => void;
  text?: 'signin_with' | 'signup_with' | 'continue_with';
}

export default function GoogleSignInButton({
  onSuccess,
  onError,
  text = 'signin_with',
}: GoogleSignInButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const { googleLogin } = useAuth();
  const [sdkReady, setSdkReady] = useState(false);

  useEffect(() => {
    let attempts = 0;
    const initGoogle = () => {
      if (window.google?.accounts?.id && buttonRef.current) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response.credential) {
              onError?.('Google did not return a sign-in credential.');
              return;
            }
            try {
              await googleLogin(response.credential);
              onSuccess?.();
            } catch (err: any) {
              onError?.(err.message || 'Google Sign-In failed.');
            }
          },
        });
        buttonRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: 'outline',
          size: 'large',
          width: Math.min(380, buttonRef.current.offsetWidth || 340),
          text,
          shape: 'rectangular',
        });
        setSdkReady(true);
        return true;
      }
      return false;
    };

    if (initGoogle()) return;

    const timer = setInterval(() => {
      attempts += 1;
      if (initGoogle() || attempts > 25) {
        clearInterval(timer);
      }
    }, 250);

    return () => clearInterval(timer);
  }, [googleLogin, onError, onSuccess, text]);

  return (
    <div className="w-full flex flex-col items-center">
      <div ref={buttonRef} className="w-full flex justify-center min-h-[44px]" />
      {!sdkReady && (
        <p className="text-xs text-gray-400 mt-1">Loading Sign In with Google...</p>
      )}
    </div>
  );
}

