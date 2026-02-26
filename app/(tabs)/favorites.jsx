import { View, Text, Alert, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import {useClerk, useUser} from "@clerk/clerk-expo";
import {useEffect, useState} from "react";
import { API_URL } from '../../constants/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import {favoritesStyles as styles} from "../../assets/styles/favorites.styles"
import { Ionicons } from '@expo/vector-icons';
import {COLORS} from "../../constants/colors";
import RecipeCard from '../../components/RecipeCard';
import NoFavoritesFound from '../../components/no-results/NoFavoritesFound';

const FavoritesScreen = () => {
  const {signOut} = useClerk();
  const {user} = useUser();
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFavorites = async() => {
      try {
        const response = await fetch(`${API_URL}/favorites/${user.id}`);
        if(!response.ok){
          throw new Error("Failed to fetch favorites");
        }

        const favorites = await response.json();

        //transform the data to match the RecipeCard component's expected format
        const transformedFavorites = favorites.map(favorite => ({
          ...favorite,
          id: favorite.recipeId
        }))

        setFavoriteRecipes(transformedFavorites);
        
      } catch (error) {
        console.log("Error loading favorites:", error);
        Alert.alert("Error", "Failed to load favorites");
      } finally{
        setLoading(false);
      }
    }

    loadFavorites();
  }, [user.id]);

  const handleSignOut = () => {
    Alert.alert("Logout", "Are you sure you want to logout", [
      {text:"Cancel", style:"cancel"},
      {text:"Logout", style:"destructive", onPress: signOut}
    ])
  }


  if(loading) return <LoadingSpinner message="Loading your favorites..." />

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Favorites</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={22} color={COLORS.text}/>
          </TouchableOpacity>
        </View>

        <View style={styles.recipesSection}>
          <FlatList
            data={favoriteRecipes}
            renderItem={({item}) => <RecipeCard recipe={item}/>}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.recipesGrid}
            scrollEnabled={false}
            ListEmptyComponent={<NoFavoritesFound/>}
          />
        </View>
      </ScrollView>
    </View>
  )
}
export default FavoritesScreen;