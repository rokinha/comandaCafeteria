import { useEffect, useState } from 'react';
import { subscribeMenuSettings } from '../services/settings/settingsService';
import { MENU_SETTINGS_DEFAULTS } from '../data/seedProducts';
import { getFriendlyError } from '../utils/errors';

export function useMenuSettings() {
  const [state, setState] = useState({
    settings: MENU_SETTINGS_DEFAULTS,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const unsubscribe = subscribeMenuSettings(
      (settings) => setState({ settings, loading: false, error: null }),
      (error) =>
        setState({
          settings: MENU_SETTINGS_DEFAULTS,
          loading: false,
          error: getFriendlyError(error),
        }),
    );

    return unsubscribe;
  }, []);

  return state;
}
