type Listener = () => void;

class GlobalLoaderStore {
  private activeApiCount = 0;
  private pageLoading = true;
  private listeners = new Set<Listener>();

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): boolean => {
    return this.pageLoading || this.activeApiCount > 0;
  };

  getCounts = (): { api: number; page: boolean } => ({
    api: this.activeApiCount,
    page: this.pageLoading,
  });

  beginApi(): void {
    this.activeApiCount += 1;
    this.emit();
  }

  endApi(): void {
    this.activeApiCount = Math.max(0, this.activeApiCount - 1);
    this.emit();
  }

  setPageLoading(loading: boolean): void {
    if (this.pageLoading === loading) return;
    this.pageLoading = loading;
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const globalLoader = new GlobalLoaderStore();
