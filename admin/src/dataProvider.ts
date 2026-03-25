import { fetchUtils } from "react-admin";
import type { DataProvider } from "react-admin";
import queryString from "query-string";
const { stringify } = queryString;

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
let refreshPromise: Promise<any> | null = null;

const refreshAuthToken = async () => {
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    if (!auth.refresh_token) throw new Error("Отсутствует токен обновления");

    if (!refreshPromise) {
        refreshPromise = fetch(`${apiUrl}/auth/refresh`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${auth.refresh_token}`
            }
        }).then(async (res) => {
            if (!res.ok) throw new Error("Не удалось обновить токен авторизации");
            const newAuth = await res.json();
            localStorage.setItem("auth", JSON.stringify(newAuth));
            return newAuth;
        }).finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
};

const extractErrorMessage = (error: any): string => {
    if (error?.body?.message) {
        if (Array.isArray(error.body.message)) return error.body.message.join(', ');
        return error.body.message;
    }
    if (error?.body?.error) return `${error.body.error}: ${error.body.message || ''}`;
    if (error?.message) return error.message;
    return `HTTP ${error?.status ?? 'unknown'} error`;
};

const httpClient = async (url: string, options: any = {}) => {
    if (!options.headers) {
        options.headers = new Headers({ Accept: "application/json" });
    }
    const auth = JSON.parse(localStorage.getItem("auth") || "{}");
    if (auth.access_token) {
        options.headers.set("Authorization", `Bearer ${auth.access_token}`);
    }

    const method = options.method || 'GET';
    console.debug(`[API] ${method} ${url}`);

    try {
        const result = await fetchUtils.fetchJson(url, options);
        console.debug(`[API] ${method} ${url} → ${result.status}`);
        return result;
    } catch (error: any) {
        console.error(`[API] ${method} ${url} → ${error.status}`, error.body || error.message);

        if (error.status === 401) {
            try {
                console.debug('[API] Token expired, refreshing...');
                const newAuth = await refreshAuthToken();
                options.headers.set("Authorization", `Bearer ${newAuth.access_token}`);
                const result = await fetchUtils.fetchJson(url, options);
                console.debug(`[API] ${method} ${url} (retry) → ${result.status}`);
                return result;
            } catch (refreshError) {
                console.error('[API] Token refresh failed', refreshError);
                return Promise.reject(error);
            }
        }

        // Re-throw with human-readable message for react-admin to show
        const message = extractErrorMessage(error);
        const richError = new Error(message);
        (richError as any).status = error.status;
        return Promise.reject(richError);
    }
};

const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const performUpload = async (token?: string) => {
        const headers: HeadersInit = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(`${apiUrl}/files/upload`, {
            method: 'POST',
            headers,
            body: formData,
        });

        if (!response.ok) {
            if (response.status === 401) throw { status: 401, message: 'Вы не авторизованы или сессия истекла' };
            const body = await response.text();
            throw new Error(body || response.statusText);
        }

        const json = await response.json();
        return json.url;
    };

    const auth = JSON.parse(localStorage.getItem("auth") || "{}");

    try {
        return await performUpload(auth.access_token);
    } catch (error: any) {
        if (error.status === 401) {
            const newAuth = await refreshAuthToken();
            return await performUpload(newAuth.access_token);
        }
        throw error;
    }
};

const processImageInput = async (images: any[]) => {
    if (!images || !Array.isArray(images)) return images;

    return Promise.all(images.map(async (image) => {
        if (image.rawFile) {
            return await uploadFile(image.rawFile);
        }
        if (typeof image === 'string') return image;
        if (image.src) return image.src;
        return image;
    }));
};

const processSingleImageInput = async (image: any) => {
    if (!image) return image;
    if (image.rawFile) {
        return await uploadFile(image.rawFile);
    }
    if (typeof image === 'string') return image;
    if (image.src) return image.src;
    return image;
}

export const dataProvider: DataProvider = {
    getList: (resource, params) => {
        const { page, perPage } = params.pagination || { page: 1, perPage: 10 };
        const { field, order } = params.sort || { field: 'id', order: 'ASC' };
        const query = {
            ...fetchUtils.flattenObject(params.filter),
            sortBy: field,
            sortOrder: order.toLowerCase(),
            page: page,
            limit: perPage,
        };
        const url = `${apiUrl}/${resource}?${stringify(query)}`;

        return httpClient(url).then(({ json }) => {
            if (Array.isArray(json)) {
                return {
                    data: json,
                    total: json.length,
                };
            }
            return {
                data: json.data,
                total: json.meta?.total || json.data.length,
            };
        });
    },

    getOne: (resource, params) =>
        httpClient(`${apiUrl}/${resource}/${params.id}`).then(({ json }) => {
            if (resource === 'products' && json.images) {
                json.images = json.images.map((url: string) => ({ src: url, title: url }));
            }
            if (resource === 'categories' && json.image) {
                json.image = { src: json.image, title: json.image };
            }
            if (resource === 'promos' && json.image) {
                json.image = { src: json.image, title: json.image };
            }
            return {
                data: json,
            };
        }),

    getMany: (resource, params) => {
        const query = {
            id: params.ids,
        };
        const url = `${apiUrl}/${resource}?${stringify(query)}`;
        return httpClient(url).then(({ json }) => ({ data: json.data || json }));
    },

    getManyReference: (resource, params) => {
        const { page, perPage } = params.pagination || { page: 1, perPage: 10 };
        const { field, order } = params.sort || { field: 'id', order: 'ASC' };
        const query = {
            ...fetchUtils.flattenObject(params.filter),
            [params.target]: params.id,
            sortBy: field,
            sortOrder: order.toLowerCase(),
            page: page,
            limit: perPage,
        };
        const url = `${apiUrl}/${resource}?${stringify(query)}`;

        return httpClient(url).then(({ json }) => ({
            data: json.data,
            total: json.meta?.total || json.data.length,
        }));
    },

    update: async (resource, params) => {
        let data = { ...params.data };

        // Remove read-only fields that might be rejected by the backend
        delete data.id;
        delete data.createdAt;
        delete data.updatedAt;

        // Remove read-only category fields not accepted by UpdateCategoryDto
        if (resource === 'categories') {
            delete data.slug;
            delete data.productCount;
        }

        // Strictly filter product payload to prevent 400 Validation errors
        if (resource === 'products') {
            const allowedFields = [
                'title', 'description', 'price', 'oldPrice', 'discount', 'image',
                'images', 'categoryId', 'productCode', 'rating', 'reviewCount',
                'inStock', 'isHit', 'isNew', 'specs', 'groupId', 'isMainVariant',
                'zoomosId', 'complementaryProductIds'
            ];
            Object.keys(data).forEach(key => {
                if (!allowedFields.includes(key)) {
                    delete data[key];
                }
            });
            if (data.complementaryProductIds && Array.isArray(data.complementaryProductIds)) {
                data.complementaryProductIds = data.complementaryProductIds.map((p: any) => typeof p === 'object' && p?.id != null ? p.id : p);
            }
        }

        // Handle Product images
        if (resource === 'products' && data.images) {
            data.images = await processImageInput(data.images);
        }
        // Handle Category image
        if (resource === 'categories' && data.image) {
            data.image = await processSingleImageInput(data.image);
        }
        // Handle Promo image
        if (resource === 'promos' && data.image) {
            data.image = await processSingleImageInput(data.image);
        }

        // Clean Addons payloads
        if (resource === 'addons' && data.options) {
            data.options = data.options.map((opt: any) => {
                if (typeof opt.id === 'string') {
                    const { id, ...rest } = opt;
                    return rest;
                }
                return opt;
            });
        }

        return httpClient(`${apiUrl}/${resource}/${params.id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }).then(({ json }) => ({ data: json }));
    },

    updateMany: (resource, params) => {
        const query = {
            id: params.ids,
        };
        return httpClient(`${apiUrl}/${resource}?${stringify(query)}`, {
            method: "PATCH",
            body: JSON.stringify(params.data),
        }).then(({ json }) => ({ data: json.data || json }));
    },

    create: async (resource, params) => {
        let data = { ...params.data };

        // Remove read-only fields
        delete data.id;
        delete data.createdAt;
        delete data.updatedAt;

        // Default specs if missing
        if (resource === 'products' && !data.specs) {
            data.specs = {};
        }

        // Strictly filter product payload to prevent 400 Validation errors
        if (resource === 'products') {
            const allowedFields = [
                'title', 'description', 'price', 'oldPrice', 'discount', 'image',
                'images', 'categoryId', 'productCode', 'rating', 'reviewCount',
                'inStock', 'isHit', 'isNew', 'specs', 'groupId', 'isMainVariant',
                'zoomosId', 'complementaryProductIds'
            ];
            Object.keys(data).forEach(key => {
                if (!allowedFields.includes(key)) {
                    delete data[key];
                }
            });
            if (data.complementaryProductIds && Array.isArray(data.complementaryProductIds)) {
                data.complementaryProductIds = data.complementaryProductIds.map((p: any) => typeof p === 'object' && p?.id != null ? p.id : p);
            }
        }

        // Handle Product images
        if (resource === 'products' && data.images) {
            data.images = await processImageInput(data.images);
        }
        // Handle Category image
        if (resource === 'categories' && data.image) {
            data.image = await processSingleImageInput(data.image);
        }
        // Handle Promo image
        if (resource === 'promos' && data.image) {
            data.image = await processSingleImageInput(data.image);
        }

        // Clean Addons payloads
        if (resource === 'addons' && data.options) {
            data.options = data.options.map((opt: any) => {
                const { id, ...rest } = opt; // Always remove ID on creation
                return rest;
            });
        }

        return httpClient(`${apiUrl}/${resource}`, {
            method: "POST",
            body: JSON.stringify(data),
        }).then(({ json }) => ({
            data: { ...data, id: json.id },
        })) as any;
    },

    delete: (resource, params) =>
        httpClient(`${apiUrl}/${resource}/${params.id}`, {
            method: "DELETE",
        }).then(({ json }) => ({ data: json })),

    deleteMany: (resource, params) => {
        return Promise.all(
            params.ids.map((id) =>
                httpClient(`${apiUrl}/${resource}/${id}`, {
                    method: 'DELETE',
                })
            )
        ).then((responses) => ({
            data: responses.map(({ json }) => json.id),
        }));
    },
};
