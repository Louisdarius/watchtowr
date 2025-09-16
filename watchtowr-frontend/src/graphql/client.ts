import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  split,
  from,
} from "@apollo/client";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient } from "graphql-ws";
import { RetryLink } from "@apollo/client/link/retry";
import { queriesURL, websocketQueriesURL } from "@/constants/defaultValues";
import { store } from "../redux-toolkit/store";

const getAccessToken = () => store.getState().authSlice.accessToken;

// Middleware link to set Authorization header for HTTP requests
const authLink = new ApolloLink((operation, forward) => {
  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      Authorization: `Bearer ${getAccessToken()}`,
    },
  }));
  return forward(operation);
});

// HTTP link for queries and mutations
const httpLink = new HttpLink({
  uri: queriesURL,
});

// WebSocket link for subscriptions with authentication
const wsLink = new GraphQLWsLink(
  createClient({
    url: websocketQueriesURL,
    connectionParams: {
      Authorization: `Bearer ${getAccessToken()}`, // Send token in connection params
    },
  })
);

// Split between HTTP and WebSocket based on operation type
const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === "OperationDefinition" &&
      definition.operation === "subscription"
    );
  },
  wsLink, // WebSocket for subscriptions
  httpLink // HTTP for queries and mutations
);

// Retry link to handle failed requests
const retryLink = new RetryLink({
  delay: {
    initial: 300,
    max: 10000,
    jitter: true,
  },
  attempts: {
    max: 1,
    retryIf: (error) => !!error,
  },
});

// Apollo Client setup
const client = new ApolloClient({
  cache: new InMemoryCache(),
  link: from([authLink, retryLink, splitLink]),
});

export default client;
