declare const NSAlert: {
  alloc(): {
    init(): {
      setMessageText(message: string): void;
      setInformativeText(info: string): void;
      runModal(): number;
    };
  };
};