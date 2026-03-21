import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { supabase } from './supabase';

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
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  } catch (error) {
    console.error('Apollo Auth Link Error:', error);
    sessionPromise = null;
    return {
      headers: {
        ...headers,
        Authorization: '',
      },
    };
  }
});

export const apolloClient = new ApolloClient({
  link: from([authLink, httpLink]),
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
      fetchPolicy: 'cache-first',
      nextFetchPolicy: 'cache-and-network',
    },
    query: {
      fetchPolicy: 'cache-first',
    },
  },
});
