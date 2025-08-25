import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsAPI } from '../services/api';
import { Product, CreateProductData, UpdateProductData, ProductFilters } from '../types/product';

export const PRODUCTS_QUERY_KEY = 'products';

// API functions using real backend
const getProducts = async (filters?: ProductFilters): Promise<Product[]> => {
  const response = await productsAPI.getAll();
  let products = response.map((p: any) => ({
    id: p.id.toString(),
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category.toLowerCase(),
    stock: p.stock,
    isActive: p.isActive,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt || p.createdAt,
    createdBy: p.createdBy?.toString() || '1'
  }));

  // Apply client-side filtering if needed
  if (filters) {
    if (filters.category) {
      products = products.filter(p => p.category === filters.category);
    }
    if (filters.isActive !== undefined) {
      products = products.filter(p => p.isActive === filters.isActive);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
      );
    }
    if (filters.minPrice !== undefined) {
      products = products.filter(p => p.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      products = products.filter(p => p.price <= filters.maxPrice!);
    }
  }

  return products;
};

const getProduct = async (id: string): Promise<Product> => {
  const response = await productsAPI.getById(id);
  return {
    id: response.id.toString(),
    name: response.name,
    description: response.description,
    price: response.price,
    category: response.category.toLowerCase(),
    stock: response.stock,
    isActive: response.isActive,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt || response.createdAt,
    createdBy: response.createdBy?.toString() || '1'
  };
};

const createProduct = async (data: CreateProductData): Promise<Product> => {
  const response = await productsAPI.create({
    name: data.name,
    description: data.description,
    price: data.price,
    sku: `SKU${Date.now()}`, // Generate SKU
    stock: data.stock,
    category: data.category,
    isActive: data.isActive ?? true
  });

  return {
    id: response.id.toString(),
    name: response.name,
    description: response.description,
    price: response.price,
    category: response.category.toLowerCase(),
    stock: response.stock,
    isActive: response.isActive,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt || response.createdAt,
    createdBy: response.createdBy?.toString() || '1'
  };
};

const updateProduct = async (data: UpdateProductData): Promise<Product> => {
  const response = await productsAPI.update(data.id, {
    name: data.name!,
    description: data.description!,
    price: data.price!,
    sku: `SKU${Date.now()}`, // Generate SKU
    stock: data.stock!,
    category: data.category!,
    isActive: data.isActive ?? true
  });

  return {
    id: response.id.toString(),
    name: response.name,
    description: response.description,
    price: response.price,
    category: response.category.toLowerCase(),
    stock: response.stock,
    isActive: response.isActive,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt || response.createdAt,
    createdBy: response.createdBy?.toString() || '1'
  };
};

const deleteProduct = async (id: string): Promise<void> => {
  await productsAPI.delete(id);
};

// React Query hooks
export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, filters],
    queryFn: () => getProducts(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: [PRODUCTS_QUERY_KEY, id],
    queryFn: () => getProduct(id),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProduct,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
      queryClient.setQueryData([PRODUCTS_QUERY_KEY, data.id], data);
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    },
  });
}