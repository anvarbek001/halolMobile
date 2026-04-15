import { createContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ProductDataType = {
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

type ProductContextType = {
  products: ProductDataType[];
  addProduct: (product: ProductDataType) => void;
  clearHistory: () => void;
};

export const ProductContext = createContext<ProductContextType>(
  {} as ProductContextType,
);

const STORAGE_KEY = "scanner_products";

export const ProductProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [products, setProducts] = useState<ProductDataType[]>([]);

  // 1. Dastur yuklanganda ma'lumotni keshdan oqish
  useEffect(() => {
    const loadStorageData = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setProducts(JSON.parse(saved));
        }
      } catch (e) {
        console.error("Keshni o'qishda xato:", e);
      }
    };
    loadStorageData();
  }, []);

  // 2. Mahsulot qo'shish funksiyasi
  const addProduct = async (data: ProductDataType) => {
    if (data.success) {
      try {
        const newList = [data, ...products];
        setProducts(newList);
        // Keshga saqlash
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
      } catch (e) {
        console.error("Saqlashda xato:", e);
      }
    }
  };

  // 3. Tarixni tozalash
  const clearHistory = async () => {
    try {
      setProducts([]);
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error("Tozalashda xato:", e);
    }
  };

  return (
    <ProductContext.Provider value={{ products, addProduct, clearHistory }}>
      {children}
    </ProductContext.Provider>
  );
};

export default ProductContext;
