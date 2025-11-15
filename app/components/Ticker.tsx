'use client';

import { useEffect, useRef, useState } from 'react';

interface TickerProps {
  messages: string[];
  onMessageComplete: () => void;
}

export default function Ticker({ messages, onMessageComplete }: TickerProps) {
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const tickerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const onMessageCompleteRef = useRef(onMessageComplete);
  const hasStartedAnimationRef = useRef(false);

  // Keep the callback ref up to date
  useEffect(() => {
    onMessageCompleteRef.current = onMessageComplete;
  }, [onMessageComplete]);

  // Clear current message when queue is cleared
  useEffect(() => {
    if (messages.length === 0) {
      // Clear any running animation
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
      setCurrentMessage(null);
      setIsAnimating(false);
      hasStartedAnimationRef.current = false;
      // Reset text position
      if (textRef.current) {
        textRef.current.style.transition = 'none';
        textRef.current.style.transform = '';
      }
    }
  }, [messages.length]);

  // Start next message when queue has items and nothing is currently displayed
  useEffect(() => {
    if (messages.length > 0 && !currentMessage) {
      const message = messages[0];
      setCurrentMessage(message);
      setIsAnimating(true);
      hasStartedAnimationRef.current = false;
    }
  }, [messages, currentMessage]);

  // Animate when currentMessage is set (only once per message)
  useEffect(() => {
    if (currentMessage && isAnimating && !hasStartedAnimationRef.current) {
      hasStartedAnimationRef.current = true;

      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (textRef.current && tickerRef.current) {
            const textWidth = textRef.current.scrollWidth;
            const tickerWidth = tickerRef.current.offsetWidth;
            // Start from right edge of screen, end when text is fully off left
            const startPosition = tickerWidth;
            const endPosition = -textWidth;
            const totalDistance = startPosition - endPosition;
            const speed = 100; // pixels per second
            const duration = totalDistance / speed;

            // Set initial position (off-screen to the right)
            textRef.current.style.transition = 'none';
            textRef.current.style.transform = `translate(${startPosition}px, -50%)`;

            // Force reflow by accessing offsetHeight
            void textRef.current.offsetHeight;

            // Start animation
            textRef.current.style.transition = `transform ${duration}s linear`;
            textRef.current.style.transform = `translate(${endPosition}px, -50%)`;

            // When animation completes, remove the message and continue
            animationRef.current = window.setTimeout(() => {
              setCurrentMessage(null);
              setIsAnimating(false);
              hasStartedAnimationRef.current = false;
              onMessageCompleteRef.current();
            }, duration * 1000);
          }
        });
      });
    }
  }, [currentMessage, isAnimating]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={tickerRef}
      className="fixed left-0 right-10 h-16 bg-white/80 backdrop-blur-sm border-y-4 border-black overflow-hidden -z-10"
      style={{
        bottom: messages.length === 0 ? '-200px' : '1.25rem',
        transition: 'none',
      }}
    >
      {currentMessage && (
        <div
          ref={textRef}
          className="absolute top-1/2 whitespace-nowrap text-black text-2xl font-bold px-4"
          style={{ willChange: 'transform', left: 0 }}
        >
          {currentMessage}
        </div>
      )}
    </div>
  );
}
