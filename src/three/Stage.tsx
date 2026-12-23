import { Component, ReactNode, Suspense, useRef } from 'react';
import { hasWebGL, useInView, useReducedMotion } from '../hooks/useEnvironment';

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface StageProps {
  className?: string;
  /** Shown without WebGL, while the 3D chunk loads, and if the scene fails. */
  fallback: ReactNode;
  /** `animate` is false off screen, in a hidden tab, or under reduced motion. */
  children: (animate: boolean) => ReactNode;
}

/** Hosts a lazily loaded three.js scene. The scene is decoration: the same data is always in the DOM. */
export default function Stage({ className, fallback, children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const webgl = hasWebGL();

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {webgl ? (
        <Boundary fallback={fallback}>
          <Suspense fallback={fallback}>{children(inView && !reduced)}</Suspense>
        </Boundary>
      ) : (
        fallback
      )}
    </div>
  );
}
