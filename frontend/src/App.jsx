// src/App.jsx
import "./App.css";
import NavigationContainer from "./navigation/NavigationContainer";
import { AuthProvider } from "./AuthContext";
import { BrowserRouter } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NavigationContainer />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
