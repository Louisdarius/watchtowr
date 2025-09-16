import { useSelector } from "react-redux";
import { RootState } from "./redux-toolkit/store";
import Authenticated from "./layout/Authenticated";
import Unauthenticated from "./layout/Unauthenticated";
const App = () => {
  const isAuthenticated = useSelector(
    (state: RootState) => state.authSlice.isAuthenticated
  );

  return <>{isAuthenticated ? <Authenticated /> : <Unauthenticated />}</>;
};

export default App;
