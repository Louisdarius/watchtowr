import { StrictMode } from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { Provider as ReduxProvider } from "react-redux";
import { ApolloProvider } from "@apollo/client";
import client from "./graphql/client";

import { createRoot } from "react-dom/client";
// import "./index.css";
import App from "./App.tsx";
import { store } from "./redux-toolkit/store.tsx";
/**
 * setup and test all mutations
 * setup and test all queries ==============> DONE
 * setup  and test all subscription - NB
 * setup client for authentication =========> DONE
 * setup app popup modal
 * setup all pages
 * setup all components
 * setup all constants
 * redux ====================================> DONE
 * change browser logo - NB
 * basic layout - NB
 *
 */

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ReduxProvider store={store}>
      <ApolloProvider client={client}>
        <ChakraProvider>
          <App />
        </ChakraProvider>
      </ApolloProvider>
    </ReduxProvider>
  </StrictMode>
);
