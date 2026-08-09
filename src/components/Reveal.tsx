import type { ElementType, ReactNode, HTMLAttributes } from 'react';
import { useReveal } from '../hooks/useReveal';

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  delay?: number;
  children: ReactNode;
  className?: string;
}

/**
 * Wraps children in a fade-up-on-enter element.
 * Hidden: translate-y-8 opacity-0. Visible: translate-y-0 opacity-100.
 * Transition: all 700ms ease-out via the `.reveal` CSS class.
 */
export default function Reveal({
  as: Tag = 'div',
  delay = 0,
  children,
  className = '',
  style,
  ...rest
}: RevealProps) {
  const { ref, visible } = useReveal<HTMLElement>(0.15);

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
