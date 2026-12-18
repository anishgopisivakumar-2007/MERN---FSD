import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser
} from "../api/authApi";
import { setUnauthorizedHandler } from "../api/axiosClient";
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [sessionMessage, setSessionMessage] = useState("");
  const restoreSession = useCallback(async () => {
    try {
      const response = await getCurrentUser();
      setUser(response.data.data);
      setStatus("authenticated");
    } catch (error) {
      setUser(null);
      setStatus("guest");
    }
  }, []);
  const login = async (credentials) => {
    const response = await loginUser(credentials);
    setUser(response.data.data);
    setStatus("authenticated");
    setSessionMessage("");
    return response;
  };
  const register = async (userData) => registerUser(userData);
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setStatus("guest");
      setSessionMessage("");
    }
  };
  const reloadProfile = async () => {
    const response = await getCurrentUser();
    setUser(response.data.data);
    setStatus("authenticated");
    return response;
  };
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setStatus("guest");
      setSessionMessage("Session expired. Please log in again.");
    });
    restoreSession();
  }, [restoreSession]);
  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        sessionMessage,
        setSessionMessage,
        login,
        logout,
        register,
        reloadProfile,
        restoreSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};