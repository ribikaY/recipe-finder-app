import { useRouter } from 'expo-router';
import { useSignUp } from '@clerk/clerk-expo';
import { useState } from 'react';
import {View, Text, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity} from 'react-native';
import {authStyles as styles} from '../../assets/styles/auth.styles';
import {Image} from "expo-image";
import { COLORS } from '../../constants/colors';
import {Ionicons} from "@expo/vector-icons";
import VerifyEmail from './verify-email';

const SignupScreen = () => {
  const router = useRouter();

  const {isLoaded, signUp} = useSignUp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);

  const handleSignUp = async () => {
    if(!email || !password){
      Alert.alert("Error", "Please enter both email and password");
      return;
    }

    if(password.length < 6){
      return Alert.alert("Error", "Password must be at least 6 characters");
    }

    if(!isLoaded) return;

    setLoading(true);

    try {
      await signUp.create({
        emailAddress: email,
        password,
      })

      await signUp.prepareEmailAddressVerification({strategy: "email_code"});

      setPendingVerification(true);
      
    } catch (error) {
      Alert.alert("Error", error.errors?.[0]?.message || "Failed to create account");
      console.error(JSON.stringify(error, null, 2));
    } finally {
      setLoading(false);
    }
  }

  if(pendingVerification){
    return (
      <VerifyEmail email={email} onBack={() => setPendingVerification(false)}/>
    )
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
          {/* Image container */}
          <View style={[styles.imageContainer, Platform.OS === "android" && {marginTop: 10}]}>
            <Image
              source={require("../../assets/images/i2.png")}
              style={styles.image}
              contentFit="contain"
            />
          </View>
          <Text style={[styles.title, Platform.OS === "android" && {marginTop: 10}]}>Create Account</Text>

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


            {/* Signup Button */}
            <TouchableOpacity
              style={[styles.authButton, loading && styles.buttonDisabled]}
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>{loading ? "Creating Account..." : "Sign Up"}</Text>
            </TouchableOpacity>

            {/* Signin Link */}
            <TouchableOpacity
              style={styles.linkContainer}
              onPress={() => router.push("/(auth)/sign-in")}
            >
              <Text style={styles.linkText}>Already have an account? <Text style={styles.link}>Sign In</Text></Text>
            </TouchableOpacity>
           </View> 
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}
export default SignupScreen;