import { createContext, useState, useEffect, useContext } from "react";
import { supabase } from "../supabaseClient";
import api from "../api";
import { setSession } from "../auth/sessionStore";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetchProfile = async (sessionUser, retries = 3) => {
    try {
      const res = await api.get("/auth/me");

      return {
        ...sessionUser,
        ...res,
      };
    } catch (err) {
      if (retries > 0) {
        await new Promise((r) => setTimeout(r, 500));
        return fetchProfile(sessionUser, retries - 1);
      }

      console.error("Greska pri izvlacenju profila", err);
      return sessionUser;
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session && isMounted) {
          setSession(session);
          const fullUser = await fetchProfile(
            session.user,
            session.access_token,
          );
          setUser(fullUser);
        }
      } catch (err) {
        console.error("Inicijalizacija propala:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        if (session) {
          setSession(session);
          const fullUser = await fetchProfile(
            session.user,
            session.access_token,
          );
          setUser(fullUser);
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setSession(null);
      }

      if (isMounted) setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError("");
    try {
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });
      if (authError) throw authError;

      setSession(authData.session);

      const fullUser = await fetchProfile(
        authData.user,
        authData.session.access_token,
      );
      setUser(fullUser);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    setError("");
    let idUser;
    try {
      if (["sminkerka", "manikirka"].includes(formData.type)) {
        const employeeId = await api.post("/auth/create-employee", {
          email: formData.email,
          password: formData.password,
        });
        console.log(employeeId);
        idUser = employeeId;
      } else {
        const { data: authData, error: authError } = await supabase.auth.signUp(
          {
            email: formData.email,
            password: formData.password,
          },
        );
        if (authError) throw authError;
        idUser = authData.user.id;
      }

      const endpoint =
        formData.type === "klijent"
          ? "/auth/register-client"
          : "/auth/register-employee";

      const { password, ...finalFormData } = formData;

      await api.post(endpoint, {
        user_id: idUser,
        ...finalFormData,
      });

      return { success: true };
    } catch (err) {
      console.log(err);
      setError(err.message);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };
  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export { AuthContext };
