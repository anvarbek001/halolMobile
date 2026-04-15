import { API_URL } from "@/constants/api";
import ProductContext from "@/context/ProductContext";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

const C = {
  green: "#20d05b",
  greenLight: "#e6f9ee",
  greenDark: "#17a348",
  dark: "#0d1f14",
  white: "#ffffff",
  gray: "#6b7a72",
  red: "#ef4444",
  bg: "#f4faf6",
  border: "#d4e6d9",
};

// Sizning JSON strukturangizga moslashtirilgan Tip
type ProductResult = {
  success: boolean;
  party_name?: string;
  brand_logo?: string;
  rating?: string | number;
  image?: string;
  description?: string;
  price?: number;
  message?: string;
  error?: string;
};

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProductResult | null>(null);
  const { addProduct } = useContext(ProductContext);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permEmoji}>📷</Text>
        <Text style={styles.permText}>Kamera ruxsati kerak</Text>
        <Text style={styles.permSub}>
          Mahsulotni tekshirish uchun kamera ishlatiladi
        </Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Ruxsat berish</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleScan = async ({ data }: { data: string }) => {
    if (scanned || loading) return;
    setScanned(true);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/products/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ qrcode: data }),
      });

      const json = await res.json();

      if (json.success) {
        addProduct(json);
      }

      setResult(json);
    } catch (e) {
      setResult({
        success: false,
        error:
          "Server bilan bog'lanishda xatolik yuz berdi. Internetni tekshiring.",
      });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setScanned(false);
    setResult(null);
  };

  return (
    <View style={styles.container}>
      {/* 1. Kamera ko'rinishi */}
      {!result && !loading && (
        <>
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleScan}
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          />
          <View style={styles.overlay}>
            <View style={styles.topDim} />
            <View style={styles.middle}>
              <View style={styles.sideDim} />
              <View style={styles.scanBox}>
                <View style={[styles.corner, styles.tl]} />
                <View style={[styles.corner, styles.tr]} />
                <View style={[styles.corner, styles.bl]} />
                <View style={[styles.corner, styles.br]} />
              </View>
              <View style={styles.sideDim} />
            </View>
            <View style={styles.bottomDim}>
              <Text style={styles.hint}>📦 Mahsulot QR kodini skanerlang</Text>
            </View>
          </View>
        </>
      )}

      {/* 2. Yuklanish holati */}
      {loading && (
        <View style={styles.loadingScreen}>
          <ActivityIndicator color={C.green} size="large" />
          <Text style={styles.loadingText}>Ma'lumotlar olinmoqda...</Text>
        </View>
      )}

      {/* 3. Natija ekrani */}
      {result && !loading && (
        <ScrollView
          style={styles.resultScreen}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Asosiy rasm */}
          {result.image && (
            <Image
              source={{ uri: result.image }}
              style={styles.productImage}
              resizeMode="cover"
            />
          )}

          <View style={{ padding: 20 }}>
            {/* Brend va Reyting */}
            <View style={styles.brandHeader}>
              {result.brand_logo && (
                <Image
                  source={{ uri: result.brand_logo }}
                  style={styles.logoCircle}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.brandTitle}>
                  {result.party_name || "Noma'lum mahsulot"}
                </Text>
                <Text style={styles.ratingText}>
                  ⭐ {result.rating || 0} Reyting
                </Text>
              </View>
            </View>

            {/* Muvaffaqiyat holati */}
            <View
              style={[
                styles.badge,
                result.success ? styles.badgeSuccess : styles.badgeError,
              ]}
            >
              <Text style={styles.badgeText}>
                {result.success
                  ? "✅ Ma'lumot topildi"
                  : "❌ Topilmadi yoki xato"}
              </Text>
            </View>

            {/* Ma'lumotlar jadvali */}
            <View style={styles.infoCard}>
              {result.price && (
                <Row
                  label="Narxi"
                  value={`${result.price.toLocaleString()} so'm`}
                />
              )}
              {result.description && (
                <View style={styles.descBox}>
                  <Text style={styles.rowLabel}>Tavsif:</Text>
                  <Text style={styles.descriptionText}>
                    {result.description}
                  </Text>
                </View>
              )}
              {(result.message || result.error) && (
                <Text style={styles.errorMessage}>
                  {result.message || result.error}
                </Text>
              )}
            </View>

            {/* Tugmalar */}
            <TouchableOpacity style={styles.btn} onPress={reset}>
              <Text style={styles.btnText}>🔍 Qayta skanerlash</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnOutline]}
              onPress={() => router.back()}
            >
              <Text style={[styles.btnText, { color: C.green }]}>
                Orqaga qaytish
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

// Yordamchi komponent
const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

const BOX = 260;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.dark },
  camera: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    backgroundColor: C.bg,
  },

  overlay: { ...StyleSheet.absoluteFillObject },
  topDim: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  middle: { flexDirection: "row", height: BOX },
  sideDim: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  bottomDim: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    paddingTop: 20,
  },
  scanBox: { width: BOX, height: BOX, position: "relative" },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: C.green,
    borderWidth: 4,
  },
  tl: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 12,
  },
  tr: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 12,
  },
  bl: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
  },
  br: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 12,
  },
  hint: { color: C.white, fontSize: 14, fontWeight: "600" },

  // Result UI
  resultScreen: { flex: 1, backgroundColor: C.bg },
  productImage: { width: "100%", height: 280, backgroundColor: "#ddd" },
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 15,
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: C.white,
  },
  brandTitle: { fontSize: 22, fontWeight: "800", color: C.dark },
  ratingText: { fontSize: 14, color: C.gray, fontWeight: "600" },

  badge: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  badgeSuccess: {
    backgroundColor: C.greenLight,
    borderWidth: 1,
    borderColor: C.green,
  },
  badgeError: {
    backgroundColor: "#fff5f5",
    borderWidth: 1,
    borderColor: C.red,
  },
  badgeText: { fontSize: 18, fontWeight: "700", color: C.dark },

  infoCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  rowLabel: { fontSize: 14, color: C.gray, fontWeight: "600" },
  rowValue: { fontSize: 15, color: C.dark, fontWeight: "700" },

  descBox: { marginTop: 15 },
  descriptionText: {
    fontSize: 14,
    color: C.gray,
    lineHeight: 22,
    marginTop: 5,
    textAlign: "left",
  },
  errorMessage: {
    color: C.red,
    marginTop: 10,
    textAlign: "center",
    fontWeight: "600",
  },

  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: C.bg,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: C.dark,
    fontWeight: "600",
  },

  btn: {
    backgroundColor: C.green,
    borderRadius: 15,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 30,
  },
  btnOutline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: C.green,
  },
  btnText: { color: C.white, fontWeight: "700", fontSize: 16 },
  permEmoji: { fontSize: 50, marginBottom: 10 },
  permText: { fontSize: 20, fontWeight: "bold" },
  permSub: { textAlign: "center", color: "gray", marginBottom: 20 },
});
