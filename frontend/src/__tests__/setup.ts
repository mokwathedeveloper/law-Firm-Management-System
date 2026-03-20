import '@testing-library/jest-dom';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), prefetch: jest.fn() }),
  usePathname: () => '/dashboard',
  useParams: () => ({ id: 'case-0001' }),
}));

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'u1', email: 'test@test.com', user_metadata: { full_name: 'Jane Doe' } } }, error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: { access_token: 'mock-token' } }, error: null }),
      onAuthStateChange: jest.fn().mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } }),
    },
    storage: { from: jest.fn().mockReturnValue({ upload: jest.fn().mockResolvedValue({ data: {}, error: null }) }) },
  },
}));

// Mock Apollo
jest.mock('@apollo/client', () => ({
  ...jest.requireActual('@apollo/client'),
  useQuery: jest.fn().mockReturnValue({ data: undefined, loading: false, error: undefined }),
  useMutation: jest.fn().mockReturnValue([jest.fn().mockResolvedValue({ data: {} }), { loading: false }]),
  ApolloProvider: ({ children }: any) => children,
  gql: jest.fn((strings: TemplateStringsArray) => strings.join('')),
  InMemoryCache: jest.fn().mockImplementation(() => ({})),
  ApolloClient: jest.fn().mockImplementation(() => ({})),
  createHttpLink: jest.fn(),
  from: jest.fn(),
}));

// Mock sonner
jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() }, Toaster: () => null }));
