import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';

const SafeScreen = ({children}) => {
  const insets = useSafeAreaInsets(); //this hook gives us the insets for the safe area, which we can use to add padding to our screen

  return (
    <View style={{paddingTop: insets.top, flex: 1, backgroundColor: COLORS.background}}>
       {children}
    </View>
  )
}
export default SafeScreen;