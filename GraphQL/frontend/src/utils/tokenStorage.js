const TOKEN_KEYS = {
  ACCESS: 'signify_access_token',
  REFRESH: 'signify_refresh_token',
};

export const tokenStorage = {
  getAccessToken() {
    return localStorage.getItem(TOKEN_KEYS.ACCESS);
  },

  getRefreshToken() {
    return localStorage.getItem(TOKEN_KEYS.REFRESH);
  },

  setTokens(accessToken, refreshToken) {
    localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
    localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);
  },

  clearTokens() {
    localStorage.removeItem(TOKEN_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_KEYS.REFRESH);
  },

  isLoggedIn() {
    return !!localStorage.getItem(TOKEN_KEYS.ACCESS);
  },
};
