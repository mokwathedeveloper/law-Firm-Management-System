import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { supabase } from './supabase';
import { toast } from 'sonner';

const httpLink = createHttpLink({ 
  uri: process.env.NEXT_PUBLIC_GRAPHQL_URL,
});

let sessionPromise: Promise<{ data: { session: any } }> | null = null;

const authLink = setContext(async (_, { headers }) => {
  try {
    if (!sessionPromise) {
      sessionPromise = supabase.auth.getSession();
      // Clear promise after 1 second to allow fresh checks for subsequent batches
      // while still batching near-simultaneous requests
      setTimeout(() => { sessionPromise = null; }, 1000);
    }
    
    const { data } = await sessionPromise;
    const token = data?.session?.access_token;
    
    return {
      headers: {
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  } catch (error) {
    console.error('Apollo Auth Link Error:', error);
    sessionPromise = null;
    return { headers };
  }
});

const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, extensions }) => {
      console.error(`[GraphQL error]: Message: ${message}`);
      if (extensions?.code === 'UNAUTHENTICATED') {
        // Handle unauthorized access (e.g., token expired or tenant suspended)
        toast.error('Session expired or access denied. Please log in again.');
      } else if (message.includes('ThrottlerException')) {
        toast.error('You are making too many requests. Please slow down.');
      }
    });
  }

  if (networkError) {
    console.error(`[Network error]: ${networkError}`);
    if ('statusCode' in networkError && networkError.statusCode === 429) {
      toast.error('Rate limit exceeded. Please try again later.');
    }
  }
});

export const apolloClient = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          tasks: { merge: false },
          cases: { merge: false },
          upcomingHearings: { merge: false },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
      nextFetchPolicy: 'cache-first',
    },
    query: {
      fetchPolicy: 'cache-first',
    },
  },
});
