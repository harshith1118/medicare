"use client";

import { signOut as firebaseSignOut, sendPasswordResetEmail as firebaseSendPasswordResetEmail } from "firebase/auth";
import { doc } from "firebase/firestore";
import { useFirebase, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { useDoc } from "@/firebase/firestore/use-doc";
import type { User } from "@/types";

export const useAuth = () => {
  const { user: firebaseUser, isUserLoading: isAuthLoading, auth } = useFirebase();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !firebaseUser) return null;
    return doc(firestore, "users", firebaseUser.uid);
  }, [firestore, firebaseUser]);

  const { data: userProfile, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const loading = isAuthLoading || (!!firebaseUser && isUserDocLoading);

  const logout = async () => {
    if(auth) {
      await firebaseSignOut(auth);
    }
  };

  const sendPasswordResetEmail = async (email: string) => {
    if(auth) {
      await firebaseSendPasswordResetEmail(auth, email);
    }
  };
  
  return { user: userProfile, firebaseUser, loading, logout, sendPasswordResetEmail, auth };
};
