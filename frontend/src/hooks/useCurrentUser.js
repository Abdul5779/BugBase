import { useCallback, useState } from 'react';
import { setActorName } from '../services/bugService';

const STORAGE_KEY = 'bugbase-user';

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

// Apply the saved name to API calls as soon as the module loads
setActorName(readStored());

// "Your name": used for comments and the change history. Saved in this browser only.
export function useCurrentUser() {
  const [name, setNameState] = useState(readStored);

  const setName = useCallback((value) => {
    const clean = value.slice(0, 60);
    setNameState(clean);
    setActorName(clean);
    try {
      if (clean.trim()) localStorage.setItem(STORAGE_KEY, clean.trim());
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable: name still applies for this session */
    }
  }, []);

  return { name, displayName: name.trim() || 'Anonymous', setName };
}
