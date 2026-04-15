import ProductContext from "@/context/ProductContext";
import { useContext, useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ModalScreen from "../modal";

const TAB_BAR_HEIGHT = Platform.OS === "ios" ? 83 : 60;

const C = {
  green: "#20d05b",
  greenDark: "#17a348",
  greenLight: "#e6f9ee",
  greenMid: "#a8edca",
  bg: "#f4faf6",
  white: "#ffffff",
  dark: "#0d1f14",
  gray: "#6b7a72",
  grayLight: "#e8eeea",
  border: "#d4e6d9",
  red: "#ef4444",
  redLight: "#fef2f2",
};

export default function TabTwoScreen() {
  const insets = useSafeAreaInsets();

  // 1. Context-dan ma'lumotlarni olamiz
  const { products, clearHistory } = useContext(ProductContext);
  const [activeFilter, setActiveFilter] = useState("Barchasi");

  // 2. Filtrlash mantiqi (Haqiqiy products massiviga asoslangan)
  const filtered = products.filter((item) => {
    if (activeFilter === "Ishonchli ✓") return item.success === true;
    if (activeFilter === "Nomalum ✗") return item.success === false;
    return true;
  });

  // 3. Hisob-kitoblar (Haqiqiy ma'lumotlardan)
  const totalCount = products.length;
  const halalCount = products.filter((p) => p.success).length;
  const progressPercent =
    totalCount > 0 ? Math.round((halalCount / totalCount) * 100) : 0;

  return (
    <View style={styles.root}>
      <ModalScreen />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 16,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Sarlavha ── */}
        <View style={styles.pageHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Skanerlangan</Text>
            <Text style={styles.pageSubtitle}>
              Jami {totalCount} ta mahsulot
            </Text>
          </View>

          {totalCount > 0 && (
            <TouchableOpacity onPress={clearHistory} style={styles.clearBtn}>
              <Text style={styles.clearBtnText}>Tozalash</Text>
            </TouchableOpacity>
          )}

          <View style={styles.statBadge}>
            <Text style={styles.statNum}>{halalCount}</Text>
            <Text style={styles.statLabel}>/{totalCount} Ishonchli</Text>
          </View>
        </View>

        {/* ── Progress bar ── */}
        <View style={styles.progressWrap}>
          <View style={styles.progressBg}>
            <View
              style={[styles.progressFill, { width: `${progressPercent}%` }]}
            />
          </View>
          <Text style={styles.progressText}>
            {totalCount > 0
              ? `${progressPercent}% mahsulotlaringiz ishonchli`
              : "Hali mahsulot skanerlanmagan"}
          </Text>
        </View>

        {/* ── Filterlar ── */}
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {["Barchasi", "Ishonchli ✓", "Nomalum ✗"].map((f) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.filterChip,
                  activeFilter === f && styles.filterChipActive,
                ]}
                onPress={() => setActiveFilter(f)}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === f && styles.filterTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Ro'yxat ── */}
        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>Ro'yxat bo'sh</Text>
            <Text style={styles.emptyText}>
              Skaner qilingan mahsulotlar tarixi shu yerda ko'rinadi.
            </Text>
          </View>
        ) : (
          <View style={styles.listWrap}>
            {filtered.map((item, index) => (
              <View key={index} style={styles.productCard}>
                <View style={styles.productImageWrap}>
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.productImage}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text style={{ fontSize: 24 }}>📦</Text>
                    </View>
                  )}
                </View>

                <View style={styles.productInfo}>
                  <View style={styles.productTopRow}>
                    <Text style={styles.productName} numberOfLines={1}>
                      {item.party_name || "Nomalum mahsulot"}
                    </Text>
                    <View
                      style={[
                        styles.halalBadge,
                        !item.success && styles.notHalalBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.halalBadgeText,
                          !item.success && styles.notHalalBadgeText,
                        ]}
                      >
                        {item.success ? "✓ Ishonchli" : "✗ Nomalum"}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.productBrand}>
                    {item.price
                      ? `${item.price.toLocaleString()} so'm`
                      : "Narx belgilanmagan"}
                  </Text>

                  {item.rating && (
                    <Text style={styles.ratingText}>
                      ⭐ {item.rating} Reyting
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 15,
    marginBottom: 12,
  },
  pageTitle: { fontSize: 24, fontWeight: "800", color: C.dark },
  pageSubtitle: { fontSize: 13, color: C.gray, marginTop: 2 },
  statBadge: {
    flexDirection: "row",
    alignItems: "baseline",
    backgroundColor: C.greenLight,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: C.greenMid,
  },
  statNum: { fontSize: 18, fontWeight: "800", color: C.green },
  statLabel: { fontSize: 12, color: C.greenDark, fontWeight: "600" },
  progressWrap: { marginHorizontal: 16, marginBottom: 16 },
  progressBg: {
    height: 8,
    backgroundColor: C.grayLight,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressFill: { height: "100%", backgroundColor: C.green },
  progressText: { fontSize: 12, color: C.gray },
  filterScroll: { paddingHorizontal: 16, paddingBottom: 16 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    marginRight: 8,
  },
  filterChipActive: { backgroundColor: C.green, borderColor: C.green },
  filterText: { fontSize: 13, fontWeight: "600", color: C.gray },
  filterTextActive: { color: C.white },
  listWrap: { paddingHorizontal: 16, gap: 12 },
  productCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: C.border,
  },
  productImageWrap: { marginRight: 12 },
  productImage: { width: 65, height: 65, borderRadius: 14 },
  imagePlaceholder: {
    width: 65,
    height: 65,
    borderRadius: 14,
    backgroundColor: C.grayLight,
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: { flex: 1 },
  productTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  productName: { fontSize: 15, fontWeight: "700", color: C.dark, flex: 1 },
  halalBadge: {
    backgroundColor: C.greenLight,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  notHalalBadge: { backgroundColor: C.redLight },
  halalBadgeText: { fontSize: 10, fontWeight: "700", color: C.green },
  notHalalBadgeText: { color: C.red },
  productBrand: { fontSize: 13, color: C.gray, marginTop: 2 },
  ratingText: { fontSize: 12, color: C.gray, marginTop: 2 },
  emptyBox: { alignItems: "center", marginTop: 100, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 50, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: C.dark },
  emptyText: { fontSize: 14, color: C.gray, textAlign: "center", marginTop: 5 },
  clearBtn: { marginRight: 15, padding: 5 },
  clearBtnText: { color: C.red, fontSize: 13, fontWeight: "700" },
});
