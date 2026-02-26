import { useSignUp } from '@clerk/clerk-expo';
import { useState } from 'react';
import {View, Text, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity} from 'react-native';
import {authStyles as styles} from '../../assets/styles/auth.styles';
import {Image} from "expo-image";
import { COLORS } from '../../constants/colors';

const VerifyEmail = ({email, onBack}) => {
  const {isLoaded, signUp, setActive} = useSignUp();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerification = async () => {
    if(!isLoaded) return; //if clerk isn't loaded, do nothing

    setLoading(true);

    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({code});

      if(signUpAttempt.status === "complete"){
        await setActive({session: signUpAttempt.createdSessionId});
      } else{
        Alert.alert("Error", "Verification failed. Please try again.");
        console.error(JSON.stringify(signUpAttempt, null, 2));
      }
      
    } catch (error) {
      Alert.alert("Error", error.errors?.[0]?.message || "Verification failed");
      console.error(JSON.stringify(error, null, 2));
      
    } finally{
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
          {/* Image container */}
          <View style={[styles.imageContainer, Platform.OS === "android" && {marginTop: 10}]}>
            <Image
              source={require("../../assets/images/i3.png")}
              style={styles.image}
              contentFit="contain"
            />
          </View>
          <Text style={[styles.title, Platform.OS === "android" && {marginTop: 10}]}>Verify Your Email</Text>
          <Text style={styles.subtitle}>We&apos;ve sent a verification code to {email}</Text>

            {/* FORM CONTAINER */}
          <View style={styles.formContainer}>
            {/* Code Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Enter verification code"
                placeholderTextColor={COLORS.textLight}
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoCapitalize="none"
              />
            </View>

            {/* Verify Button */}
            <TouchableOpacity
              style={[styles.authButton, loading && styles.buttonDisabled]}
              onPress={handleVerification}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>{loading ? "Verifying...": "Verify Email"}</Text>
            </TouchableOpacity>

            {/* Back to signup */}
            <TouchableOpacity
              style={styles.linkContainer}
              onPress={onBack}
            >
              <Text style={styles.linkText}>Back to Sign Up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>  
  )
}
export default VerifyEmail;