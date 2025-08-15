import { Provider } from "react-redux";
import Shell from "./Shell";
import { store } from "../store/index.js";

function App() {
  return (
    <Provider store={store}>
      <Shell />
    </Provider>
  );
}

export default App;