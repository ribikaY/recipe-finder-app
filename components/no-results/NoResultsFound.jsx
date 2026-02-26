import { View, Text } from 'react-native';
import { searchStyles as styles } from "../../assets/styles/search.styles";
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from "../../constants/colors";

const NoResultsFound = () => {
  return (
    <View style={styles.emptyState}>
      <Ionicons name="search-outline" size={64} color={COLORS.textLight} />
      <Text style={styles.emptyTitle}>No recipes found</Text>
      <Text style={styles.emptyDescription}>
        Try adjusting your search or try different keywords
      </Text>
    </View>
  )
}
export default NoResultsFound;