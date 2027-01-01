import { useState, useEffect } from "react";
import axios from "axios";
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
} from "../firebase/firebase.config";
import { AuthContext } from "./AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const saveUserToDatabase = async (
    firebaseUser,
    customRole = null,
    customPhone = "",
    customPhoto = "",
  ) => {
    if (!firebaseUser?.email) return null;
    try {
      const token = await firebaseUser.getIdToken();
      const payload = {
        name: firebaseUser.displayName || "Anonymous User",
        email: firebaseUser.email,
        photoURL: customPhoto || firebaseUser.photoURL || "",
        phone: customPhone || "",
      };

      if (customRole) {
        payload.role = customRole;
      }

      const response = await axios.post(`${API_URL}/users`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.warn(
        "MongoDB user sync notice:",
        error.response?.data?.message || error.message,
      );
      return null;
    }
  };

  const createUser = async (
    email,
    password,
    displayName = "",
    role = "student",
    phone = "",
    photoURL = "",
  ) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // Firebase প্রোফাইলে নাম ও ছবি সেট করা
      if (displayName || photoURL) {
        await updateProfile(result.user, {
          displayName: displayName || result.user.displayName,
          photoURL: photoURL || "",
        });
      }

      await saveUserToDatabase(result.user, role, phone, photoURL);
      return result;
    } finally {
      setLoading(false);
    }
  };

  const signIn = (email, password) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await saveUserToDatabase(result.user, null);
      return result;
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (name, photo) => {
    if (!auth.currentUser) return;
    await updateProfile(auth.currentUser, {
      displayName: name,
      photoURL: photo,
    });
    await saveUserToDatabase(auth.currentUser, null, "", photo);
  };

  const logOut = () => {
    setLoading(true);
    return signOut(auth);
  };

  const getToken = async (forceRefresh = false) => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken(forceRefresh);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser?.email) {
        await saveUserToDatabase(currentUser, null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const authInfo = {
    user,
    currentUser: user,
    loading,
    setLoading,
    createUser,
    signIn,
    signInWithGoogle,
    updateUserProfile,
    logOut,
    getToken,
    saveUserToDatabase,
  };

  return (
    <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;
