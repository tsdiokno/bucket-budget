import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const PRIVACY_STORAGE_KEY = 'bucket_budget_masked_fields';

export const MASKED_DOTS = '••••••';

interface PrivacyContextValue {
  maskedFields: Record<string, boolean>;
  isMasked: (fieldKey: string) => boolean;
  toggleMask: (fieldKey: string) => void;
  setMasked: (fieldKey: string, masked: boolean) => void;
}

const PrivacyContext = createContext<PrivacyContextValue>({
  maskedFields: {},
  isMasked: () => false,
  toggleMask: () => {},
  setMasked: () => {},
});

function loadMaskedFields(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(PRIVACY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, boolean>;
    }
  } catch (err) {
    console.warn('Failed to parse privacy mask state from localStorage:', err);
  }
  return {};
}

export const PrivacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [maskedFields, setMaskedFields] = useState<Record<string, boolean>>(() => loadMaskedFields());

  useEffect(() => {
    try {
      localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(maskedFields));
    } catch (err) {
      console.warn('Failed to persist privacy mask state:', err);
    }
  }, [maskedFields]);

  const isMasked = useCallback(
    (fieldKey: string) => Boolean(maskedFields[fieldKey]),
    [maskedFields]
  );

  const toggleMask = useCallback((fieldKey: string) => {
    setMaskedFields((prev) => {
      const nextValue = !prev[fieldKey];
      if (!nextValue) {
        const { [fieldKey]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [fieldKey]: true };
    });
  }, []);

  const setMasked = useCallback((fieldKey: string, masked: boolean) => {
    setMaskedFields((prev) => {
      if (!masked) {
        if (!prev[fieldKey]) return prev;
        const { [fieldKey]: _, ...rest } = prev;
        return rest;
      }
      if (prev[fieldKey]) return prev;
      return { ...prev, [fieldKey]: true };
    });
  }, []);

  return (
    <PrivacyContext.Provider value={{ maskedFields, isMasked, toggleMask, setMasked }}>
      {children}
    </PrivacyContext.Provider>
  );
};

export function usePrivacy(): PrivacyContextValue {
  return useContext(PrivacyContext);
}
