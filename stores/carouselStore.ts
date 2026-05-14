import { create } from 'zustand';

interface CarouselStoreState {
  activeIndex: Record<string, number>;
  setActiveIndex: (postId: string, index: number) => void;
}

export const useCarouselStore = create<CarouselStoreState>((set) => ({
  activeIndex: {},
  setActiveIndex: (postId, index) =>
    set((s) => ({
      activeIndex: { ...s.activeIndex, [postId]: index },
    })),
}));
