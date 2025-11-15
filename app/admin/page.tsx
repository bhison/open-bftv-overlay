'use client';

import { useState, useRef, useEffect } from 'react';

const PASSWORD = 'bangfacetvisntreal';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const shouldRefocusRef = useRef(false);

  // Check for saved authentication on mount
  useEffect(() => {
    const savedAuth = localStorage.getItem('admin_authenticated');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    } else {
      // Focus password input on mount
      setTimeout(() => passwordRef.current?.focus(), 100);
    }
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === PASSWORD) {
      setIsAuthenticated(true);
      localStorage.setItem('admin_authenticated', 'true');
      setPassword('');
      setPasswordError('');
    } else {
      setPasswordError('Incorrect password');
      setPassword('');
      passwordRef.current?.focus();
    }
  };

  const handleClearTicker = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: '!clear' }),
      });

      if (response.ok) {
        setMessage('Ticker cleared successfully!');
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error || 'Failed to clear ticker'}`);
      }
    } catch (error) {
      setMessage('Error: Failed to clear ticker');
      console.error('Error clearing ticker:', error);
    } finally {
      setLoading(false);
    }
  };

  // Refocus input after state updates
  useEffect(() => {
    if (shouldRefocusRef.current && !loading) {
      // Use requestAnimationFrame to ensure DOM has updated
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      shouldRefocusRef.current = false;
    }
  }, [loading, text]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (response.ok) {
        setMessage('Text sent successfully!');
        setText('');
        shouldRefocusRef.current = true;
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error || 'Failed to send text'}`);
        shouldRefocusRef.current = true;
      }
    } catch (error) {
      setMessage('Error: Failed to send text');
      console.error('Error sending text:', error);
      shouldRefocusRef.current = true;
    } finally {
      setLoading(false);
    }
  };

  // Show password form if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="w-full max-w-md p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold mb-6 text-center">Admin Authentication</h1>
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Password
              </label>
              <input
                ref={passwordRef}
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError('');
                }}
                placeholder="Enter password..."
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:text-white"
                autoFocus
              />
              {passwordError && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{passwordError}</p>
              )}
            </div>
            
            <button
              type="submit"
              disabled={!password.trim()}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="w-full max-w-md p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Text Overlay Admin</h1>
          <button
            onClick={() => {
              setIsAuthenticated(false);
              localStorage.removeItem('admin_authenticated');
            }}
            className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            Logout
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="text" className="block text-sm font-medium mb-2">
              Text to Display
            </label>
            <input
              ref={inputRef}
              id="text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to display on overlay..."
              className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:text-white"
              disabled={loading}
            />
          </div>
          
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || !text.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Sending...' : 'Send'}
            </button>
            <button
              type="button"
              onClick={handleClearTicker}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Clear Ticker
            </button>
          </div>
        </form>

        {message && (
          <div
            className={`mt-4 p-3 rounded-md ${
              message.includes('Error')
                ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                : 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

