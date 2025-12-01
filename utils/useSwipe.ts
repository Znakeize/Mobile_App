import { useEffect, useRef } from 'react';

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

export interface SwipeHandlers {
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
}

interface UseSwipeOptions extends SwipeHandlers {
    minSwipeDistance?: number;
    preventDefaultTouchmoveEvent?: boolean;
}

/**
 * Custom hook for detecting swipe gestures on touch devices
 * @param options - Swipe handlers and configuration
 * @returns Ref to attach to the element
 */
export const useSwipe = <T extends HTMLElement = HTMLDivElement>(
    options: UseSwipeOptions = {}
) => {
    const {
        onSwipeLeft,
        onSwipeRight,
        onSwipeUp,
        onSwipeDown,
        minSwipeDistance = 50,
        preventDefaultTouchmoveEvent = false
    } = options;

    const elementRef = useRef<T>(null);
    const touchStart = useRef<{ x: number; y: number } | null>(null);
    const touchEnd = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        const handleTouchStart = (e: TouchEvent) => {
            touchEnd.current = null;
            touchStart.current = {
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY
            };
        };

        const handleTouchMove = (e: TouchEvent) => {
            touchEnd.current = {
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY
            };

            if (preventDefaultTouchmoveEvent) {
                e.preventDefault();
            }
        };

        const handleTouchEnd = () => {
            if (!touchStart.current || !touchEnd.current) return;

            const deltaX = touchStart.current.x - touchEnd.current.x;
            const deltaY = touchStart.current.y - touchEnd.current.y;
            const absDeltaX = Math.abs(deltaX);
            const absDeltaY = Math.abs(deltaY);

            // Determine if horizontal or vertical swipe
            if (absDeltaX > absDeltaY) {
                // Horizontal swipe
                if (absDeltaX > minSwipeDistance) {
                    if (deltaX > 0) {
                        onSwipeLeft?.();
                    } else {
                        onSwipeRight?.();
                    }
                }
            } else {
                // Vertical swipe
                if (absDeltaY > minSwipeDistance) {
                    if (deltaY > 0) {
                        onSwipeUp?.();
                    } else {
                        onSwipeDown?.();
                    }
                }
            }

            touchStart.current = null;
            touchEnd.current = null;
        };

        element.addEventListener('touchstart', handleTouchStart, { passive: true });
        element.addEventListener('touchmove', handleTouchMove, { passive: !preventDefaultTouchmoveEvent });
        element.addEventListener('touchend', handleTouchEnd, { passive: true });

        return () => {
            element.removeEventListener('touchstart', handleTouchStart);
            element.removeEventListener('touchmove', handleTouchMove);
            element.removeEventListener('touchend', handleTouchEnd);
        };
    }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, minSwipeDistance, preventDefaultTouchmoveEvent]);

    return elementRef;
};
