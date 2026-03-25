import { useState, useEffect, useCallback, useRef } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:4000';

const getToken = () => {
    try {
        const auth = JSON.parse(localStorage.getItem('auth') || '{}');
        return auth.access_token || auth.token || '';
    } catch {
        return '';
    }
};

async function apiCall<T>(path: string): Promise<T> {
    const token = getToken();
    const res = await fetch(`${apiUrl}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export interface ProductOption {
    id: number;
    title: string;
    productCode: string;
    image?: string;
    categoryName?: string;
}

interface CategoryOption {
    id: number;
    name: string;
}

interface ProductSelectProps {
    value: number | '';
    onChange: (id: number | '') => void;
    label?: string;
    size?: 'small' | 'medium';
    disabled?: boolean;
    sx?: object;
}

function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return debouncedValue;
}

export const ProductSelect = ({ value, onChange, label = 'Товар *', size = 'small', disabled, sx }: ProductSelectProps) => {
    const [inputValue, setInputValue] = useState('');
    const [options, setOptions] = useState<ProductOption[]>([]);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [categoryId, setCategoryId] = useState<number | ''>('');
    const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);

    const debouncedSearch = useDebounce(inputValue, 350);

    const fetchProducts = useCallback(async (search: string, catId: number | '') => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search.trim()) params.set('search', search.trim());
            if (catId) params.set('categoryId', String(catId));
            params.set('limit', '30');
            const data = await apiCall<ProductOption[]>(`/api/products/list-ids?${params}`);
            setOptions(Array.isArray(data) ? data : []);
        } catch {
            setOptions([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts(debouncedSearch, categoryId);
    }, [debouncedSearch, categoryId, fetchProducts]);

    useEffect(() => {
        apiCall<CategoryOption[]>('/api/categories')
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
    }, []);

    const fetchedForRef = useRef<number | null>(null);

    useEffect(() => {
        if (!value) {
            setSelectedProduct(null);
            fetchedForRef.current = null;
            return;
        }
        const found = options.find((p) => p.id === value);
        if (found) {
            setSelectedProduct(found);
            return;
        }
        if (fetchedForRef.current === value) return;
        fetchedForRef.current = value;
        apiCall<ProductOption[]>(`/api/products/list-ids?search=${value}&limit=5`)
            .then((data) => {
                const p = (Array.isArray(data) ? data : []).find((x) => x.id === value);
                if (p) setSelectedProduct(p);
            })
            .catch(() => { fetchedForRef.current = null; });
    }, [value, options]);

    const handleChange = (_: unknown, newValue: ProductOption | string | null) => {
        if (newValue === null || newValue === '') {
            setSelectedProduct(null);
            setInputValue('');
            onChange('');
            return;
        }
        if (typeof newValue === 'string') {
            const numId = parseInt(newValue.replace(/^#/, ''), 10);
            if (!isNaN(numId)) {
                onChange(numId);
                setSelectedProduct({ id: numId, title: `№${numId}`, productCode: '' });
                setInputValue('');
            }
            return;
        }
        setSelectedProduct(newValue);
        setInputValue('');
        onChange(newValue.id);
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, ...sx }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Autocomplete
                    size={size}
                    sx={{ flex: 1, minWidth: 200 }}
                    options={options}
                    value={selectedProduct}
                    inputValue={inputValue}
                    onInputChange={(_, v) => setInputValue(v)}
                    onChange={handleChange}
                    getOptionLabel={(opt) =>
                        typeof opt === 'string' ? opt : `#${opt.id} — ${opt.title}${opt.categoryName ? ` (${opt.categoryName})` : ''}`
                    }
                    isOptionEqualToValue={(opt, val) => opt.id === val.id}
                    loading={loading}
                    freeSolo
                    filterOptions={(x) => x}
                    disabled={disabled}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label={label}
                            placeholder="Поиск по названию, коду или ID (#4325)"
                            InputProps={{
                                ...params.InputProps,
                                startAdornment: (
                                    <>
                                        <SearchIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                                        {params.InputProps.startAdornment}
                                    </>
                                ),
                                endAdornment: (
                                    <>
                                        {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                        {params.InputProps.endAdornment}
                                    </>
                                ),
                            }}
                        />
                    )}
                    renderOption={(props, opt) => (
                        <li {...props} key={opt.id}>
                            <Box>
                                <Typography variant="body2">
                                    #{opt.id} — {opt.title}
                                </Typography>
                                {opt.categoryName && (
                                    <Typography variant="caption" color="text.secondary">
                                        {opt.categoryName}
                                    </Typography>
                                )}
                            </Box>
                        </li>
                    )}
                />
                <Autocomplete
                    size={size}
                    sx={{ minWidth: 180 }}
                    options={[{ id: -1, name: 'Все категории' }, ...categories]}
                    value={categoryId === '' ? { id: -1, name: 'Все категории' } : categories.find((c) => c.id === categoryId) ?? { id: -1, name: 'Все категории' }}
                    getOptionLabel={(opt) => opt.name}
                    isOptionEqualToValue={(opt, val) => opt.id === val.id}
                    onChange={(_, v) => setCategoryId(v?.id && v.id !== -1 ? v.id : '')}
                    renderInput={(params) => (
                        <TextField {...params} label="Категория" placeholder="Фильтр" />
                    )}
                    disabled={disabled}
                />
            </Box>
        </Box>
    );
};
