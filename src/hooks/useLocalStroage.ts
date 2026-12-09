

export function setStorage<T>(key: string, value: T): boolean {
  try {
    const serializedValue = JSON.stringify(value);

    localStorage.setItem(key, serializedValue);

    return true;
  } catch (error) {
    console.error(`Failed to save "${key}" to localStorage:`, error);
    return false;
  }
}


export function getStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);

    if (item === null) {
      return fallback;
    }

    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Failed to read "${key}" from localStorage:`, error);
    return fallback;
  }
}


export function removeStorage(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Failed to remove "${key}":`, error);
    return false;
  }
}

  
export function clearStorage(): boolean {
  try {
    localStorage.clear();
    return true;
  } catch (error) {
    console.error("Failed to clear localStorage:", error);
    return false;
  }
}
