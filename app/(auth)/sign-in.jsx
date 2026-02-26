import { useRouter } from 'expo-router';
import { useSignIn } from '@clerk/clerk-expo';
import { useState } from 'react';
import {View, Text, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity} from 'react-native';
import {authStyles as styles} from '../../assets/styles/auth.styles';
import {Image} from "expo-image";
import { COLORS } from '../../constants/colors';
import {Ionicons} from "@expo/vector-icons";


const SigninScreen = () => {
  const router = useRouter();

  const {signIn, setActive, isLoaded} = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if(!email || !password){
      Alert.alert("Error", "Please enter both email and password");
      return;
    }

    if(!isLoaded) return;

    setLoading(true);

    try {
      const signInAttempt = await signIn.create({
        identifier: email,
        password,
      })

      if(signInAttempt.status === "complete"){
        await setActive({session: signInAttempt.createdSessionId});
      }
      else {
        Alert.alert("Sign In Failed", signInAttempt.errors[0].message);
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
      
    } catch (error) {
      Alert.alert("Error", error.errors?.[0]?.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 40}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.imageContainer, Platform.OS === "android" && {marginTop: 10}]}>
            <Image
              source={require("../../assets/images/i1.png")}
              style={styles.image}
              contentFit="contain"
            />
          </View>
          <Text style={[styles.title, Platform.OS === "android" && {marginTop: 10}]}>Welcome Back</Text>

          {/* FORM CONTAINER */}
          <View style={styles.formContainer}>
            {/* Email Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Enter email"
                placeholderTextColor={COLORS.textLight}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Enter password"
                placeholderTextColor={COLORS.textLight}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(prev => !prev)}
              >
                <Ionicons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color={COLORS.textLight}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.authButton, loading && styles.buttonDisabled]}
              onPress={handleSignIn}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>{loading ? "Signing In..." : "Sign In"}</Text>
            </TouchableOpacity>

            {/* Signup Link */}
            <TouchableOpacity
              style={styles.linkContainer}
              onPress={() => router.push("/(auth)/sign-up")}
            >
              <Text style={styles.linkText}>Don&apos;t have an account? <Text style={styles.link}>Sign Up</Text></Text>
            </TouchableOpacity>
           </View> 
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}
export default SigninScreen;