declare module 'bootstrap/dist/js/bootstrap.bundle.min.js';

declare module '@splidejs/react-splide' {
  import type { ComponentType, ReactNode } from 'react';
  export const Splide: ComponentType<{
    'aria-label'?: string;
    options?: Record<string, unknown>;
    children?: ReactNode;
  }>;
  export const SplideSlide: ComponentType<{ children?: ReactNode }>;
}
