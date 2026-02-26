import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Image } from "expo-image";
import { homeStyles as styles } from "../assets/styles/home.styles";

export default function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <View style={styles.categoryFilterContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryFilterScrollContent}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category.name;
          return (
            <TouchableOpacity
                key={category.id}
                style={[styles.categoryButton, isSelected && styles.selectedCategory]}
                onPress={() => onSelectCategory(category.name)}
                activeOpacity={0.7}
            >
                <View
                    style={[
                    styles.imageWrapper,
                    isSelected && styles.selectedImageWrapper,
                    ]}
                >
                    <Image
                    source={{ uri: category.image  }}
                    style={styles.categoryImage}
                    contentFit="cover"
                    transition={300}
                    />
                </View>

                <Text
                    style={[
                    styles.categoryText,
                    isSelected && styles.selectedCategoryText,
                    ]}
                >
                    {category.name}
                </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}