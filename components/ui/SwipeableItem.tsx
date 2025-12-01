import React, { ReactNode } from 'react';
import { useSwipe } from '../../utils/useSwipe';

interface SwipeableItemProps {
    children: ReactNode;
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    className?: string;
    activeClassName?: string;
    swipeDistance?: number;
}

/**
 * SwipeableItem component for list items with swipe actions
 * Commonly used for swipe-to-delete or swipe-to-edit patterns
 */
export const SwipeableItem: React.FC<SwipeableItemProps> = ({
    children,
    onSwipeLeft,
    onSwipeRight,
    className = '',
    activeClassName = '',
    swipeDistance = 60
}) => {
    const [isActive, setIsActive] = React.useState(false);

    const swipeRef = useSwipe<HTMLDivElement>({
        onSwipeLeft: () => {
            setIsActive(true);
            onSwipeLeft?.();
            setTimeout(() => setIsActive(false), 150);
        },
        onSwipeRight: () => {
            setIsActive(true);
            onSwipeRight?.();
            setTimeout(() => setIsActive(false), 150);
        },
        minSwipeDistance: swipeDistance
    });

    return (
        <div
            ref={swipeRef}
            className={`${className} ${isActive ? activeClassName : ''} transition-transform duration-150`}
        >
            {children}
        </div>
    );
};
