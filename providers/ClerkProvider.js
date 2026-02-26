import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from '@clerk/clerk-expo/token-cache';

const ClerkProviderComponent = ({ children }) => {
  return (
     <ClerkProvider tokenCache={tokenCache}>
        {children}
     </ClerkProvider>
  )
}
export default ClerkProviderComponent;