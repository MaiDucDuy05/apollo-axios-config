import { ApolloClient, InMemoryCache, HttpLink, Observable } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { tokenStorage } from '../utils/tokenStorage';

const GRAPHQL_URI = 'http://localhost:4000/';

// 1. HTTP Link
const httpLink = new HttpLink({ uri: GRAPHQL_URI });

// 2. Auth Link — attach access token to every request
const authLink = setContext((_, { headers }) => {
  const token = tokenStorage.getAccessToken();
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

// 3. Refresh token helper (raw fetch to avoid circular Apollo calls)
const refreshAccessToken = async () => {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  const response = await fetch(GRAPHQL_URI, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `
        mutation RefreshToken($token: String!) {
          refreshToken(token: $token) {
            accessToken
            refreshToken
          }
        }
      `,
      variables: { token: refreshToken },
    }),
  });

  const result = await response.json();

  if (result.errors || !result.data?.refreshToken) {
    throw new Error('Refresh failed: ' + (result.errors?.[0]?.message || 'Unknown error'));
  }

  tokenStorage.setTokens(result.data.refreshToken.accessToken, result.data.refreshToken.refreshToken);
  return result.data.refreshToken.accessToken;
};

// 4. Error Link — intercept UNAUTHENTICATED and retry with new token
let isRefreshing = false;
let pendingRequests = [];

const resolvePendingRequests = () => {
  pendingRequests.forEach((callback) => callback());
  pendingRequests = [];
};

const errorLink = onError(({ graphQLErrors, operation, forward }) => {
  if (!graphQLErrors) return;

  const hasAuthError = graphQLErrors.some(
    (err) =>
      err.extensions?.code === 'UNAUTHENTICATED' ||
      err.message?.includes('Not authenticated')
  );

  if (!hasAuthError) return;

  if (isRefreshing) {
    return new Observable((observer) => {
      pendingRequests.push(() => {
        const token = tokenStorage.getAccessToken();
        operation.setContext(({ headers = {} }) => ({
          headers: {
            ...headers,
            authorization: `Bearer ${token}`,
          },
        }));
        forward(operation).subscribe(observer);
      });
    });
  }

  isRefreshing = true;

  return new Observable((observer) => {
    refreshAccessToken()
      .then((newToken) => {
        operation.setContext(({ headers = {} }) => ({
          headers: {
            ...headers,
            authorization: `Bearer ${newToken}`,
          },
        }));

        resolvePendingRequests();
        forward(operation).subscribe(observer);
      })
      .catch((err) => {
        pendingRequests = [];
        tokenStorage.clearTokens();
        window.location.href = '/login';
        observer.error(err);
      })
      .finally(() => {
        isRefreshing = false;
      });
  });
});

// 5. Compose and export Apollo Client
const apolloClient = new ApolloClient({
  link: errorLink.concat(authLink.concat(httpLink)),
  cache: new InMemoryCache(),
});

export default apolloClient;
