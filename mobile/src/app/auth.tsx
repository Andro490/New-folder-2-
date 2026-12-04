import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
  ImageBackground, Image, ScrollView, Animated, KeyboardTypeOptions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { registerUser, loginUser } from "../services/serverApi";

interface AuthInputProps {
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  secureTextEntry?: boolean;
  showToggle?: boolean;
  isPasswordVisible?: boolean;
  onTogglePassword?: () => void;
}

function AuthInput({
  icon,
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  autoCapitalize = "sentences",
  secureTextEntry = false,
  showToggle = false,
  isPasswordVisible = false,
  onTogglePassword,
}: AuthInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.inputWrapper, focused && styles.inputWrapperFocused]}>
      <View style={[styles.inputIconBox, focused && styles.inputIconBoxFocused]}>
        <Ionicons
          name={icon}
          size={19}
          color={focused ? "#38bdf8" : "#94a3b8"}
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#64748b"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secureTextEntry && !isPasswordVisible}
        textAlign="right"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />

      {showToggle && onTogglePassword && (
        <TouchableOpacity
          onPress={onTogglePassword}
          style={styles.eyeButton}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="#94a3b8"
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function AuthScreen() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const logoFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 65, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, { toValue: -6, duration: 1600, useNativeDriver: true }),
        Animated.timing(logoFloat, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleSubmit = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      Alert.alert("خطأ", "من فضلك أدخل البريد الإلكتروني وكلمة المرور");
      return;
    }
    if (!isLogin && !username.trim()) {
      Alert.alert("خطأ", "من فضلك أدخل اسم المستخدم");
      return;
    }
    if (!isLogin && !phone.trim()) {
      Alert.alert("خطأ", "من فضلك أدخل رقم الهاتف للتواصل معك عند الفوز");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await loginUser(cleanEmail, password);
      } else {
        await registerUser(username.trim(), cleanEmail, password, phone.trim());
      }
      router.replace("/");
    } catch (error: any) {
      Alert.alert("تنبيه", error?.message || "حدث خطأ أثناء الاتصال بالسيرفر، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/home_bg_stadium.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <LinearGradient
        colors={["rgba(5,11,32,0.72)", "rgba(5,11,32,0.88)", "rgba(3,7,20,0.97)"]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Hero Logo & Brand */}
            <Animated.View
              style={[
                styles.logoArea,
                { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
              ]}
            >
              <Animated.View style={[styles.logoGlowWrap, { transform: [{ translateY: logoFloat }] }]}>
                <Image
                  source={require("../../assets/images/kora_royal_logo.png")}
                  style={styles.logoImage}
                />
              </Animated.View>

              <Text style={styles.logoMain}>فوائد جيمينج</Text>
              <Text style={styles.logoSub}>FAWAED GAMING</Text>

              <View style={styles.taglineBadge}>
                <Ionicons name="trophy" size={14} color="#facc15" />
                <Text style={styles.logoTagline}>الملعب الأفضل للمزادات والتحديات</Text>
              </View>
            </Animated.View>

            {/* Glassmorphic Auth Card */}
            <Animated.View
              style={[
                styles.cardOuter,
                { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
              ]}
            >
              <LinearGradient
                colors={["rgba(15, 23, 42, 0.92)", "rgba(9, 14, 34, 0.96)"]}
                style={styles.card}
              >
                {/* Top Golden Accent Line */}
                <LinearGradient
                  colors={["transparent", "#38bdf8", "#facc15", "#38bdf8", "transparent"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.cardTopAccent}
                />

                {/* Mode Switcher */}
                <View style={styles.toggleRow}>
                  <TouchableOpacity
                    style={styles.toggleBtnWrap}
                    onPress={() => setIsLogin(true)}
                    activeOpacity={0.85}
                  >
                    {isLogin ? (
                      <LinearGradient
                        colors={["#2563eb", "#0284c7"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.toggleBtnActive}
                      >
                        <Ionicons name="log-in-outline" size={17} color="#fff" />
                        <Text style={styles.toggleTextActive}>تسجيل الدخول</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.toggleBtn}>
                        <Text style={styles.toggleText}>تسجيل الدخول</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.toggleBtnWrap}
                    onPress={() => setIsLogin(false)}
                    activeOpacity={0.85}
                  >
                    {!isLogin ? (
                      <LinearGradient
                        colors={["#2563eb", "#0284c7"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.toggleBtnActive}
                      >
                        <Ionicons name="person-add-outline" size={16} color="#fff" />
                        <Text style={styles.toggleTextActive}>حساب جديد</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.toggleBtn}>
                        <Text style={styles.toggleText}>حساب جديد</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                <Text style={styles.formHeading}>
                  {isLogin ? "أهلاً بعودتك يا بطل 👋" : "أنشئ حسابك وابدأ التحدي ⚽"}
                </Text>

                {/* Inputs */}
                {!isLogin && (
                  <>
                    <AuthInput
                      icon="person-outline"
                      placeholder="اسم المستخدم (يظهر للمنافسين)"
                      value={username}
                      onChangeText={setUsername}
                      autoCapitalize="none"
                    />
                    <AuthInput
                      icon="call-outline"
                      placeholder="رقم الهاتف (للتواصل عند الفوز بالجوائز 🎁)"
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                    />
                  </>
                )}

                <AuthInput
                  icon="mail-outline"
                  placeholder="البريد الإلكتروني"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <AuthInput
                  icon="lock-closed-outline"
                  placeholder="كلمة المرور"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  showToggle
                  isPasswordVisible={showPassword}
                  onTogglePassword={() => setShowPassword((prev) => !prev)}
                />

                {/* Submit CTA */}
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={loading}
                  activeOpacity={0.88}
                  style={styles.submitShadowWrap}
                >
                  <LinearGradient
                    colors={loading ? ["#166534", "#14532d"] : ["#22c55e", "#16a34a"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtn}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Ionicons
                          name={isLogin ? "rocket-outline" : "game-controller-outline"}
                          size={21}
                          color="#fff"
                        />
                        <Text style={styles.submitText}>
                          {isLogin ? "دخول للملعب" : "إنشاء الحساب"}
                        </Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>

            {/* Footer Mode Switch */}
            <TouchableOpacity
              onPress={() => setIsLogin((prev) => !prev)}
              style={styles.footerSwitch}
              activeOpacity={0.75}
            >
              <Text style={styles.footerSwitchText}>
                {isLogin ? "جديد في فوائد جيمينج؟ " : "عندك حساب بالفعل؟ "}
                <Text style={styles.footerSwitchHighlight}>
                  {isLogin ? "أنشئ حساب الآن" : "سجّل دخولك"}
                </Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#050B20",
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  logoArea: {
    alignItems: "center",
    marginBottom: 24,
  },
  logoGlowWrap: {
    width: 102,
    height: 102,
    borderRadius: 51,
    backgroundColor: "rgba(0, 242, 254, 0.08)",
    borderWidth: 1.5,
    borderColor: "rgba(250, 204, 21, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#00f2fe",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 10,
  },
  logoImage: {
    width: 86,
    height: 86,
    resizeMode: "contain",
  },
  logoMain: {
    fontSize: 38,
    color: "#ffffff",
    fontWeight: "900",
    textAlign: "center",
    textShadowColor: "#00f2fe",
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  logoSub: {
    fontSize: 20,
    color: "#38bdf8",
    fontWeight: "900",
    marginTop: 2,
    letterSpacing: 3,
    textAlign: "center",
    textShadowColor: "#0284c7",
    textShadowRadius: 14,
    textShadowOffset: { width: 0, height: 0 },
  },
  taglineBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderWidth: 1,
    borderColor: "rgba(250, 204, 21, 0.25)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  logoTagline: {
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: "600",
  },
  cardOuter: {
    borderRadius: 26,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "rgba(56, 189, 248, 0.26)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 14,
  },
  card: {
    padding: 20,
    paddingTop: 18,
  },
  cardTopAccent: {
    height: 2,
    width: "75%",
    alignSelf: "center",
    marginBottom: 16,
    borderRadius: 2,
  },
  toggleRow: {
    flexDirection: "row-reverse",
    backgroundColor: "rgba(2, 6, 23, 0.65)",
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    marginBottom: 16,
    gap: 4,
  },
  toggleBtnWrap: {
    flex: 1,
  },
  toggleBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleBtnActive: {
    paddingVertical: 11,
    borderRadius: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    shadowColor: "#38bdf8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  toggleText: {
    color: "#64748b",
    fontWeight: "bold",
    fontSize: 14,
  },
  toggleTextActive: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 14,
  },
  formHeading: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 15,
    borderWidth: 1.2,
    borderColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: 12,
    paddingHorizontal: 10,
    minHeight: 54,
  },
  inputWrapperFocused: {
    borderColor: "#38bdf8",
    backgroundColor: "rgba(56, 189, 248, 0.08)",
  },
  inputIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  inputIconBoxFocused: {
    backgroundColor: "rgba(56, 189, 248, 0.16)",
  },
  input: {
    flex: 1,
    color: "#ffffff",
    fontSize: 15,
    paddingVertical: 12,
  },
  eyeButton: {
    padding: 6,
    marginRight: 4,
  },
  submitShadowWrap: {
    marginTop: 8,
    borderRadius: 28,
    shadowColor: "#22c55e",
    shadowRadius: 14,
    shadowOpacity: 0.55,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  submitBtn: {
    borderRadius: 28,
    paddingVertical: 15,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#4ade80",
  },
  submitText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 17,
  },
  footerSwitch: {
    marginTop: 20,
    alignItems: "center",
    paddingVertical: 6,
  },
  footerSwitchText: {
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: "600",
  },
  footerSwitchHighlight: {
    color: "#38bdf8",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});
