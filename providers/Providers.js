import ClerkProviderComponent from "@/providers/ClerkProvider";

const Providers = ({children}) => {
  return (
    <ClerkProviderComponent>
      {children}
    </ClerkProviderComponent>
  )
}
export default Providers