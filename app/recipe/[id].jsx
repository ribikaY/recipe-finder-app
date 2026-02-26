import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, Alert, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { API_URL } from '../../constants/api';
import { useUser } from '@clerk/clerk-expo';
import { MealAPI } from '../../services/mealAPI';
import LoadingSpinner from '../../components/LoadingSpinner';
import {recipeDetailStyles as styles} from "../../assets/styles/recipe-detail.styles";
import { Image } from 'expo-image';
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from "../../constants/colors";
import { WebView } from "react-native-webview";

const RecipeDetailScreen = () => {
  const {id:recipeId} = useLocalSearchParams();  

  const router = useRouter();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const {user} = useUser();
  const userId = user?.id;

  useEffect(() => {
    const checkIfSaved = async() => {
        try {
            const response = await fetch(`${API_URL}/favorites/${userId}`);
            const favorites = response.json();

            const isRecipeSaved = Array.isArray(favorites) && favorites.some((fav) => fav.recipeId === parseInt(recipeId));
            setIsSaved(isRecipeSaved);
        } catch (error) {
            console.error("Error checking if recipe is saved:", error);
        }
    };

    const loadRecipeDetail = async () => {
        setLoading(true);
        try {
            const mealData = await MealAPI.getMealById(recipeId);
            if(mealData) {
                const transformedRecipe = MealAPI.transformMealData(mealData);

                const recipeWithVideo = {
                    ...transformedRecipe,
                    youtubeUrl: mealData.strYoutube || null
                };

                setRecipe(recipeWithVideo);
            }
            
        } catch (error) {
            console.error("Error loading recipe detail:", error);
        } finally {
            setLoading(false);
        }
    }

    checkIfSaved();
    loadRecipeDetail();
  }, [recipeId, userId]);

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    let videoId = null;

    // watch?v=
    if (parsedUrl.searchParams.get("v")) {
      videoId = parsedUrl.searchParams.get("v");
    }

    // shorts
    else if (parsedUrl.pathname.includes("/shorts/")) {
      videoId = parsedUrl.pathname.split("/shorts/")[1]?.split("/")[0];
    }

    // youtu.be
    else if (parsedUrl.hostname.includes("youtu.be")) {
      videoId = parsedUrl.pathname.replace("/", "");
    }

    if (!videoId) return null;

    const embedYoutubeUrl = `https://www.youtube.com/embed/${videoId}`;
    const proxiedUrl = `https://corsproxy.io/?url=${encodeURIComponent(embedYoutubeUrl)}`;

    return proxiedUrl;
  } catch {
    return null;
  }
};

  const handleToggleSave = async() => {
    setIsSaving(true);

    try {
        if(isSaved){
            //remove from favorites
            const response = await fetch(`${API_URL}/favorites/${userId}/${recipeId}`,{
                method: "DELETE"
            });
            if(!response.ok) throw new Error("Failed to remove recipe");

            setIsSaved(false);

        } else {
            //add to favorites
            const response = await fetch(`${API_URL}/favorites`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId,
                    recipeId: parseInt(recipeId),
                    title: recipe.title,
                    image: recipe.image,
                    cookTime: recipe.cookTime,
                    servings: recipe.servings
                })
            });

            if(!response.ok) throw new Error("Failed to save recipe");

            setIsSaved(true);
        }
        
    } catch (error) {
        console.error("Error toggling recipe save:", error);
        Alert.alert("Error","Something went wrong. Please try again");
    } finally{
        setIsSaving(false);
    }
  };

  if(loading) return <LoadingSpinner message="Loading recipe details..." />

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* HEADER */}
        <View style={styles.headerContainer}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: recipe.image }}
              style={styles.headerImage}
              contentFit="cover"
            />
          </View>

          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.9)"]}
            style={styles.gradientOverlay}
          />

          <View style={styles.floatingButtons}>
            <TouchableOpacity
              style={styles.floatingButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.floatingButton,
                { backgroundColor: isSaving ? COLORS.gray : COLORS.primary },
              ]}
              onPress={handleToggleSave}
              disabled={isSaving}
            >
              <Ionicons
                name={isSaving ? "hourglass" : isSaved ? "bookmark" : "bookmark-outline"}
                size={24}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>

          {/* Title Section */}
          <View style={styles.titleSection}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{recipe.category}</Text>
            </View>
            <Text style={styles.recipeTitle}>{recipe.title}</Text>
            {recipe.area && (
              <View style={styles.locationRow}>
                <Ionicons name="location" size={16} color={COLORS.white} />
                <Text style={styles.locationText}>{recipe.area} Cuisine</Text>
              </View>
            )}
          </View>
        </View>


        {/* Content section */}
        <View style={styles.contentSection}>
            {/* Quick Stats */}
            <View style={styles.statsContainer}>
                <View style={[styles.statCard, Platform.OS === "ios" ? {shadowColor: COLORS.shadow} : {shadowColor: COLORS.shadow + 33}]}>
                    <LinearGradient
                        colors={["#FF6B6B", "#FF8E53"]}
                        style={styles.statIconContainer}
                    >
                        <Ionicons name="time" size={20} color={COLORS.white}/>
                    </LinearGradient>
                    <Text style={styles.statValue}>{recipe.cookTime}</Text>
                    <Text style={styles.statLabel}>Prep Time</Text>
                </View>

                <View style={[styles.statCard, Platform.OS === "ios" ? {shadowColor: COLORS.shadow} : {shadowColor: COLORS.shadow + 33}]}>
                    <LinearGradient
                        colors={["#4ECDC4", "#44A08D"]}
                        style={styles.statIconContainer}
                    >
                        <Ionicons name="people" size={20} color={COLORS.white}/>
                    </LinearGradient>
                    <Text style={styles.statValue}>{recipe.servings}</Text>
                    <Text style={styles.statLabel}>Servings</Text>
                </View>
            </View>

            {recipe.youtubeUrl && (
            <View style={styles.sectionContainer}>
              <View style={styles.sectionTitleRow}>
                <LinearGradient
                  colors={["#FF0000", "#CC0000"]}
                  style={styles.sectionIcon}
                >
                  <Ionicons name="play" size={16} color={COLORS.white} />
                </LinearGradient>

                <Text style={styles.sectionTitle}>Video Tutorial</Text>
              </View>

              <View style={styles.videoCard}>
                <WebView
                  style={styles.webview}
                  source={{ uri: getYouTubeEmbedUrl(recipe.youtubeUrl) }}
                  allowsFullscreenVideo
                  mediaPlaybackRequiresUserAction={false}
                />
              </View>
            </View>
          )}

          {/* INGREDIENTS SECTION */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionTitleRow}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primary + "80"]}
                style={styles.sectionIcon}
              >
                <Ionicons name="list" size={16} color={COLORS.white} />
              </LinearGradient>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{recipe.ingredients.length}</Text>
              </View>
            </View>

            <View style={styles.ingredientsGrid}>
              {recipe.ingredients.map((ingredient, index) => (
                <View key={index} style={[styles.ingredientCard, Platform.OS === "ios" ? {shadowColor: COLORS.shadow} : {shadowColor: COLORS.shadow + 33}]}>
                  <View style={styles.ingredientNumber}>
                    <Text style={styles.ingredientNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.ingredientText}>{ingredient}</Text>
                  <View style={styles.ingredientCheck}>
                    <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.textLight} />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* INSTRUCTIONS SECTION */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionTitleRow}>
              <LinearGradient
                colors={["#9C27B0", "#673AB7"]}
                style={styles.sectionIcon}
              >
                <Ionicons name="book" size={16} color={COLORS.white} />
              </LinearGradient>
              <Text style={styles.sectionTitle}>Instructions</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{recipe.instructions.length}</Text>
              </View>
            </View>

            <View style={styles.instructionsContainer}>
              {recipe.instructions.map((instruction, index) => (
                <View key={index} style={[styles.instructionCard, Platform.OS === "ios" ? {shadowColor: COLORS.shadow} : {shadowColor: COLORS.shadow + 55}]}>
                  <LinearGradient
                    colors={[COLORS.primary, COLORS.primary + "CC"]}
                    style={styles.stepIndicator}
                  >
                    <Text style={styles.stepNumber}>{index + 1}</Text>
                  </LinearGradient>
                  <View style={styles.instructionContent}>
                    <Text style={styles.instructionText}>{instruction}</Text>
                    <View style={styles.instructionFooter}>
                      <Text style={styles.stepLabel}>Step {index + 1}</Text>
                      <TouchableOpacity style={styles.completeButton}>
                        <Ionicons name="checkmark" size={16} color={COLORS.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleToggleSave}
            disabled={isSaving}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primary + "CC"]}
              style={styles.buttonGradient}
            >
              <Ionicons name="heart" size={20} color={COLORS.white} />
              <Text style={styles.buttonText}>
                {isSaved ? "Remove from Favorites" : "Add to Favorites"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>  
    </View>
  )
}
export default RecipeDetailScreen;