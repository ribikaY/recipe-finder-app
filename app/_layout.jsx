import { ClerkLoaded, ClerkLoading } from "@clerk/clerk-expo";
import Providers from "@/providers/Providers";
import { Slot } from "expo-router";
import SafeScreen from "../components/SafeScreen";
import LoadingSpinner from "../components/LoadingSpinner";

export default function RootLayout() {
  return (
    <Providers>
      <SafeScreen>
        <ClerkLoading>
         <LoadingSpinner />
        </ClerkLoading>
        <ClerkLoaded>
          <Slot />
        </ClerkLoaded>
      </SafeScreen>
    </Providers>
  )
}
