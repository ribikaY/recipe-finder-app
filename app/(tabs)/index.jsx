import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import {MealAPI} from '../../services/mealAPI';
import {homeStyles as styles} from '../../assets/styles/home.styles';
import {Image} from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CategoryFilter from '../../components/CategoryFilter';
import RecipeCard from '../../components/RecipeCard';
import LoadingSpinner from "../../components/LoadingSpinner";

/**
 * Returns a promise that resolves after a specified number of milliseconds.
 *
 * @param {number} ms - The number of milliseconds to wait before resolving.
 * @returns {Promise<void>} A promise that resolves after the specified delay.
 */
// const sleep = (ms) => new Promise(resolve => setTimeout(() => resolve, ms)) 

const HomeScreen = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredRecipe, setFeaturedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);

      //Promise.all to fetch all data at once
      const [apiCategories, randomMeals, featuredMeal] = await Promise.all([
        MealAPI.getCategories(),
        MealAPI.getRandomMeals(12),
        MealAPI.getRandomMeal(),
      ]);

      //transform categories
      const transformedCategories = apiCategories.map((cat, index) => ({
        id: index+1,
        name: cat.strCategory,
        image:cat.strCategoryThumb,
        description: cat.strCategoryDescription,
      }))

      setCategories(transformedCategories);

      if(!selectedCategory){
        console.log(transformedCategories[0].name)
        setSelectedCategory(transformedCategories[0].name)
      }

      //transform random meals
      const transformedMeals = randomMeals.map(
        (meal) => MealAPI.transformMealData(meal)
      ).filter(meal => meal !== null);
      
      setRecipes(transformedMeals);

      //transform featured meal
      const transformedFeatured = MealAPI.transformMealData(featuredMeal);
      setFeaturedRecipe(transformedFeatured);
    } catch (error) {
      console.log("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }

  //load category data when user selects a category
  const loadCategoryData = async (category) => {
    try {
      const meals = await MealAPI.filterByCategory(category);
      const transformedMeals = meals.map(
        (meal) => MealAPI.transformMealData(meal)
      ).filter(meal => meal !== null);
      
      setRecipes(transformedMeals);
    } catch (error) {
      console.error("Error loading category data:", error);
      setRecipes([]);
    }
  }  

  //handle category selection
  const handleCategorySelect = async (category) => {
    setSelectedCategory(category);
    await loadCategoryData(category);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // await sleep(2000);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if(loading && !refreshing) return <LoadingSpinner message="Loading recipes..." showIcon={true} icon="restaurant-outline"/>

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
          {/* Animal Icons */}
        <View style={styles.welcomeSection}>
          <Image
           source={require('../../assets/images/lamb.png')}
           style={{
            width: 100,
            height:100
           }}
          />

          <Image
           source={require('../../assets/images/chicken.png')}
           style={{
            width: 100,
            height:100
           }}
          /> 

           <Image
           source={require('../../assets/images/pork.png')}
           style={{
            width: 100,
            height:100
           }}
          />  
        </View>

        {/* Featured Section */}
        {
          featuredRecipe && (
            <View style={styles.featuredSection}>
              <TouchableOpacity
                style={styles.featuredCard}
                activeOpacity={0.9}
                onPress={() => router.push(`/recipe/${featuredRecipe.id}`)}
              >
                <View style={styles.featuredImageContainer}>
                  <Image
                    source={{uri: featuredRecipe.image}}
                    style={styles.featuredImage}
                    contentFit="cover"
                    transition={500}
                   /> 
                   <View style={styles.featuredOverlay}>
                    <View style={styles.featuredBadge}>
                      <Text style={styles.featuredBadgeText}>Featured</Text>
                    </View> 

                    <View style={styles.featuredContent}>
                      <Text style={styles.featuredTitle} numberOfLines={2}>
                        {featuredRecipe.title}
                      </Text>

                      <View style={styles.featuredMeta}>
                        <View style={styles.metaItem}>
                          <Ionicons name="time-outline" size={16} color={COLORS.white} />
                          <Text style={styles.metaText}>{featuredRecipe.cookTime}</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Ionicons name="people-outline" size={16} color={COLORS.white} />
                          <Text style={styles.metaText}>{featuredRecipe.servings}</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Ionicons name="location-outline" size={16} color={COLORS.white} />
                          <Text style={styles.metaText}>{featuredRecipe.area}</Text>
                        </View>
                      </View>
                    </View> 
                   </View>
                </View>
              </TouchableOpacity>
            </View>  
          )
        }

        {/* Categories Section */}
        {
          categories.length > 0 && (
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategorySelect}
            />
          )
        }

        {/* Recipes card */}
        <View style={styles.recipesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{selectedCategory}</Text>
          </View>

          <FlatList
            data={recipes}
            renderItem={({item}) => <RecipeCard recipe={item}/>}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.recipesGrid}
            scrollEnabled={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="restaurant-outline" size={64} color={COLORS.textLight}/>
                <Text style={styles.emptyTitle}>No recipes found</Text>
                <Text style={styles.emptyDescription}>Try a different category</Text>
              </View>  
            }
          />
        </View>
      </ScrollView>
    </View>
  )
}
export default HomeScreen;