let counter = Date.now();
export const uid = (): string => (counter++).toString(36) + Math.random().toString(36).slice(2, 6);
