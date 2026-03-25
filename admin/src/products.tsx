import React, { useState, useEffect, useRef } from 'react';
import { useFormContext } from 'react-hook-form';
import {
    ReferenceInput,
    TabbedForm,
    FormTab,
    TextField,
    TextInput,
    useRecordContext,
    useCreate,
    useCreateSuggestionContext,
    useGetList,
    Loading,
    ChipField,
    ReferenceField,
    Toolbar,
    SaveButton,
    List,
    Datagrid,
    EditButton,
    FunctionField,
    NumberField,
    AutocompleteInput,
    AutocompleteArrayInput,
    NumberInput,
    BooleanInput,
    ImageInput,
    ImageField,
    Edit,
    Create,
    ReferenceArrayInput,
    useListContext
} from "react-admin";
import { RichTextInput } from 'ra-input-rich-text';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField as MuiTextField,
    Button as MuiButton,
    Box,
    Typography,
    Chip,
    Avatar
} from '@mui/material';

const RelatedProducts = () => {
    const record = useRecordContext();
    const { data, isLoading } = useGetList(
        'products',
        {
            filter: { groupId: record?.groupId ?? '' },
            pagination: { page: 1, perPage: 20 },
            sort: { field: 'id', order: 'ASC' }
        },
        { enabled: !!record?.groupId }
    );

    if (!record || !record.groupId) return null;
    if (isLoading) return <Loading />;

    // Filter out current product
    const related = data?.filter(p => p.id !== record.id) || [];

    if (related.length === 0) {
        return (
            <Box mt={2} mb={2}>
                <Typography variant="body2" color="textSecondary">
                    Нет других товаров с таким же ID группы ({record.groupId})
                </Typography>
            </Box>
        );
    }

    return (
        <Box mt={2} mb={4} border={1} borderColor="grey.300" borderRadius={1} p={2}>
            <Typography variant="h6" gutterBottom>Связанные товары (варианты)</Typography>
            <Datagrid data={related} bulkActionButtons={false} sort={{ field: 'id', order: 'ASC' }}>
                <TextField source="id" />
                <FunctionField
                    label="Изображение"
                    render={(r: any) => {
                        const img = r.images?.[0];
                        const src = typeof img === 'string' ? img : img?.src;
                        return src ? <img src={src} alt={r.title} style={{ width: 30, height: 30, objectFit: 'contain' }} /> : null;
                    }}
                />
                <TextField source="title" label="Название" />
                <TextField source="productCode" label="Код" />
                <NumberField source="price" label="Цена" />
                <EditButton />
            </Datagrid>
        </Box>
    );
};

const CreateCategory = () => {
    const { filter, onCancel, onCreate } = useCreateSuggestionContext();
    const [value, setValue] = useState(filter || '');
    const [create, { isPending }] = useCreate();

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        create(
            'categories',
            { data: { name: value } },
            {
                onSuccess: (data) => {
                    setValue('');
                    onCreate(data);
                },
            }
        );
    };

    return (
        <Dialog open onClose={onCancel}>
            <form onSubmit={handleSubmit}>
                <DialogTitle>Создать категорию</DialogTitle>
                <DialogContent>
                    <MuiTextField
                        autoFocus
                        margin="dense"
                        label="Название категории"
                        fullWidth
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <MuiButton onClick={onCancel}>Отмена</MuiButton>
                    <MuiButton type="submit" disabled={isPending} variant="contained" color="primary">
                        Создать
                    </MuiButton>
                </DialogActions>
            </form>
        </Dialog>
    );
};

const PriceInputs = () => {
    const { setValue, getValues } = useFormContext();

    const recalculateDiscount = (newPrice: number, currentOldPrice: number) => {
        if (currentOldPrice > 0 && newPrice > 0) {
            if (newPrice >= currentOldPrice) {
                setValue('discount', 0);
            } else {
                const disc = Math.round(((currentOldPrice - newPrice) / currentOldPrice) * 100);
                setValue('discount', disc);
            }
        }
    };

    const recalculatePrice = (newDiscount: number, currentOldPrice: number) => {
        if (currentOldPrice > 0) {
            const newPrice = Math.round(currentOldPrice * (1 - newDiscount / 100));
            setValue('price', newPrice);
        }
    };

    return (
        <>
            <NumberInput
                source="oldPrice"
                label="Старая цена"
                min={0}
                parse={(val) => (val === '' ? null : Number(val))}
                onChange={(e) => {
                    const old = Number(e.target.value);
                    const currentPrice = Number(getValues('price'));
                    recalculateDiscount(currentPrice, old);
                }}
            />
            <NumberInput
                source="price"
                label="Цена"
                onChange={(e) => {
                    const p = Number(e.target.value);
                    const old = Number(getValues('oldPrice'));
                    recalculateDiscount(p, old);
                }}
            />
            <NumberInput
                source="discount"
                label="Скидка (%)"
                onChange={(e) => {
                    const d = Number(e.target.value);
                    const old = Number(getValues('oldPrice'));
                    recalculatePrice(d, old);
                }}
            />
        </>
    );
};

const ProductTitle = () => {
    const record = useRecordContext();
    return <span>Товар {record ? `"${record.title}"` : ''}</span>;
};

const BrandFilter = (props: { source?: string }) => {
    const [brands, setBrands] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
        const auth = JSON.parse(localStorage.getItem("auth") || "{}");
        fetch(`${apiUrl}/products/brands`, {
            headers: auth.access_token ? { Authorization: `Bearer ${auth.access_token}` } : {},
        })
            .then((r) => r.ok ? r.json() : [])
            .then((data) => setBrands(Array.isArray(data) ? data : []))
            .catch(() => setBrands([]))
            .finally(() => setLoading(false));
    }, []);
    const choices = brands.map((b) => ({ id: b, name: b }));
    return (
        <AutocompleteInput
            source="brand"
            label="Бренд"
            choices={choices}
            optionText="name"
            disabled={loading}
            {...props}
        />
    );
};

const productFilters = [
    <TextInput key="search" label="Поиск" source="search" alwaysOn />,
    <BrandFilter key="brand" source="brand" />,
    <ReferenceInput key="categoryId" source="categoryId" reference="categories" label="Категория">
        <AutocompleteInput optionText="name" />
    </ReferenceInput>,
];

const DragSelectWrapper = ({ children }: { children: React.ReactNode }) => {
    const listContext = useListContext();
    const { data, selectedIds, onSelect } = listContext;
    const lastSelectedIdsRef = useRef(selectedIds);
    useEffect(() => {
        lastSelectedIdsRef.current = selectedIds;
    }, [selectedIds]);

    const dataRef = useRef(data);
    useEffect(() => {
        dataRef.current = data;
    }, [data]);

    useEffect(() => {
        let isDragging = false;
        let dragMode: 'select' | 'deselect' = 'select';
        let dragProcessedIds = new Set<any>();

        const getRowId = (tr: Element) => {
            const tbody = tr.closest('.MuiTableBody-root');
            if (tbody && dataRef.current) {
                const rows = Array.from(tbody.querySelectorAll('.MuiTableRow-root'));
                const index = rows.indexOf(tr);
                if (index !== -1 && dataRef.current[index]) {
                    return dataRef.current[index].id;
                }
            }
            return null;
        };

        const handleMouseDown = (e: MouseEvent) => {
            if (e.button !== 0) return;

            const target = e.target as HTMLElement;
            const td = target.closest('td');
            const tr = target.closest('tr');

            const isCheckboxClick = td && (td.classList.contains('MuiTableCell-paddingCheckbox') || target.closest('.MuiCheckbox-root'));

            if (tr && (isCheckboxClick || e.shiftKey)) {
                const id = getRowId(tr);
                if (id !== null) {
                    isDragging = true;
                    dragProcessedIds.clear();

                    const isSelected = lastSelectedIdsRef.current.includes(id);
                    dragMode = isSelected ? 'deselect' : 'select';
                    document.body.style.userSelect = 'none';
                }
            }
        };

        const handleMouseUp = () => {
            if (isDragging) {
                isDragging = false;
                document.body.style.userSelect = '';
            }
        };

        const handleMouseOver = (e: MouseEvent) => {
            if (!isDragging || e.buttons !== 1) {
                if (isDragging) {
                    isDragging = false;
                    document.body.style.userSelect = '';
                }
                return;
            }

            const target = e.target as HTMLElement;
            const tr = target.closest('.MuiTableRow-root');
            if (!tr) return;

            const id = getRowId(tr);
            if (id !== null && !dragProcessedIds.has(id)) {
                dragProcessedIds.add(id);
                let currentSelection = [...lastSelectedIdsRef.current];
                if (dragMode === 'select' && !currentSelection.includes(id)) {
                    currentSelection.push(id);
                } else if (dragMode === 'deselect' && currentSelection.includes(id)) {
                    currentSelection = currentSelection.filter(selId => selId !== id);
                }

                if (currentSelection.length !== lastSelectedIdsRef.current.length) {
                    onSelect(currentSelection);
                    lastSelectedIdsRef.current = currentSelection;
                }
            }
        };

        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('mouseover', handleMouseOver);
            document.body.style.userSelect = '';
        };
    }, [onSelect]);

    return <>{children}</>;
};

export const ProductList = () => (
    <List filters={productFilters}>
        <DragSelectWrapper>
            <Datagrid rowClick="edit" bulkActionButtons={true} sx={{
                '& .column-title': { fontWeight: 600 },
            }}>
                <TextField source="id" label="ID" width={50} />
                <FunctionField
                    label="Фото"
                    render={(record: any) => {
                        const img = record.images?.[0];
                        const src = typeof img === 'string' ? img : img?.src;
                        return src ? (
                            <Avatar
                                src={src}
                                alt={record.title}
                                variant="rounded"
                                sx={{ width: 48, height: 48, bgcolor: 'transparent' }}
                            />
                        ) : <Avatar variant="rounded" sx={{ width: 48, height: 48 }}>Нет</Avatar>;
                    }}
                />
                <TextField source="title" label="Название" sortBy="title" />
                <TextField source="brand" label="Бренд" sortBy="brand" emptyText="—" />
                <FunctionField
                    label="Цена"
                    sortBy="price"
                    render={(record: any) => (
                        <Typography fontWeight="bold" color={record.discount > 0 ? "error.main" : "text.primary"}>
                            {record.price?.toLocaleString('ru-RU')} BYN
                        </Typography>
                    )}
                />
                <FunctionField
                    label="Скидка"
                    sortBy="discount"
                    render={(record: any) => (
                        record.discount > 0 ? <Chip label={`-${record.discount}%`} size="small" color="error" /> : null
                    )}
                />
                <FunctionField
                    label="Статус"
                    render={(record: any) => (
                        <Box display="flex" gap={1}>
                            {record.isHit && <Chip label="Хит" size="small" color="warning" sx={{ fontWeight: 'bold' }} />}
                            {record.isNew && <Chip label="Новинка" size="small" color="success" sx={{ fontWeight: 'bold' }} />}
                            {!record.inStock && <Chip label="Нет в наличии" size="small" color="default" sx={{ opacity: 0.5 }} />}
                        </Box>
                    )}
                />
                <ReferenceField source="categoryId" reference="categories" label="Категория" link={false}>
                    <ChipField source="name" size="small" color="primary" variant="outlined" />
                </ReferenceField>
                <EditButton label="" />
            </Datagrid>
        </DragSelectWrapper>
    </List>
);

interface SpecEntry {
    key: string;
    value: string;
}

const SpecsInput = () => {
    const { getValues, setValue } = useFormContext();
    const [specs, setSpecs] = useState<SpecEntry[]>(() => {
        const current = getValues('specs') || {};
        return Object.entries(current).map(([key, value]) => ({ key, value: String(value) }));
    });

    const handleChange = (newSpecs: SpecEntry[]) => {
        setSpecs(newSpecs);
        const specsObj = newSpecs.reduce<Record<string, string>>((acc, item) => {
            if (item.key) acc[item.key] = item.value;
            return acc;
        }, {});
        setValue('specs', specsObj, { shouldDirty: true });
    };

    const addSpec = () => {
        handleChange([...specs, { key: '', value: '' }]);
    };

    const removeSpec = (index: number) => {
        const newSpecs = [...specs];
        newSpecs.splice(index, 1);
        handleChange(newSpecs);
    };

    const updateSpec = (index: number, field: 'key' | 'value', val: string) => {
        const newSpecs = [...specs];
        newSpecs[index][field] = val;
        handleChange(newSpecs);
    };

    return (
        <Box width="100%" mb={2}>
            <Typography variant="h6" gutterBottom>Характеристики</Typography>
            {specs.map((spec, index) => (
                <Box key={spec.key || index} display="flex" gap={2} mb={1} alignItems="center">
                    <MuiTextField
                        label="Название"
                        value={spec.key}
                        onChange={(e) => updateSpec(index, 'key', e.target.value)}
                        size="small"
                        fullWidth
                    />
                    <MuiTextField
                        label="Значение"
                        value={spec.value}
                        onChange={(e) => updateSpec(index, 'value', e.target.value)}
                        size="small"
                        fullWidth
                    />
                    <MuiButton color="error" onClick={() => removeSpec(index)}>
                        X
                    </MuiButton>
                </Box>
            ))}
            <MuiButton variant="outlined" onClick={addSpec}>
                Добавить характеристику
            </MuiButton>
        </Box>
    );
};

const CustomToolbar = () => (
    <Toolbar sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: 100,
        backgroundColor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        justifyContent: 'space-between',
        p: 2,
    }}>
        <SaveButton label="Сохранить изменения" size="large" variant="contained" />
    </Toolbar>
);

export const ProductEdit = () => (
    <Edit title={<ProductTitle />}>
        <TabbedForm toolbar={<CustomToolbar />}>
            <FormTab label="Основное">
                <TextInput disabled source="id" label="ID" />
                <TextInput source="title" label="Название" fullWidth />
                <ReferenceInput source="categoryId" reference="categories" label="Категория">
                    <AutocompleteInput optionText="name" label="Категория" create={<CreateCategory />} fullWidth />
                </ReferenceInput>
                <Box display="flex" gap={2}>
                    <BooleanInput source="isHit" label="Хит продаж" />
                    <BooleanInput source="isNew" label="Новинка" />
                    <BooleanInput source="inStock" label="В наличии" />
                </Box>
                <RichTextInput source="description" label="Описание" sx={{ '& .tiptap': { minHeight: 400, maxHeight: 600, overflowY: 'auto' }, '& .ProseMirror': { minHeight: 400, maxHeight: 600, overflowY: 'auto' } }} />
                <Box display="flex" gap={2}>
                    <NumberInput source="reviewCount" label="Количество отзывов" />
                    <NumberInput source="rating" label="Рейтинг" />
                </Box>
            </FormTab>
            <FormTab label="Цена и Варианты">
                <Box display="flex" gap={2} alignItems="center">
                    <PriceInputs />
                </Box>
                <Box display="flex" gap={2} mt={2}>
                    <TextInput source="productCode" label="Код товара (Артикул)" fullWidth />
                    <TextInput source="groupId" label="ID группы (для вариантов)" helperText="Одинаковый для всех вариантов одной модели (например: iphone-15-pro)" fullWidth />
                </Box>
            </FormTab>
            <FormTab label="Фотографии" path="media">
                <ImageInput source="images" label="Загрузить изображения" accept={{ 'image/*': [] }} multiple>
                    <ImageField source="src" title="title" />
                </ImageInput>
            </FormTab>
            <FormTab label="Характеристики" path="specs">
                <SpecsInput />
            </FormTab>
            <FormTab label="Доп. товары" path="complementary">
                <Typography variant="h6" gutterBottom>Сопутствующие товары</Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Эти товары будут предлагаться покупателю как дополнительные в карточке основного товара.
                </Typography>
                <ReferenceArrayInput source="complementaryProductIds" reference="products" label="Выберите товары" perPage={100}>
                    <AutocompleteArrayInput 
                        optionText="title" 
                        fullWidth 
                    />
                </ReferenceArrayInput>
            </FormTab>
        </TabbedForm>
        <RelatedProducts />
    </Edit>
);

export const ProductCreate = () => (
    <Create title="Создать товар">
        <TabbedForm toolbar={<CustomToolbar />}>
            <FormTab label="Основное">
                <TextInput source="title" label="Название" fullWidth />
                <ReferenceInput source="categoryId" reference="categories" label="Категория">
                    <AutocompleteInput optionText="name" label="Категория" create={<CreateCategory />} fullWidth />
                </ReferenceInput>
                <Box display="flex" gap={2}>
                    <BooleanInput source="isHit" label="Хит продаж" />
                    <BooleanInput source="isNew" label="Новинка" />
                    <BooleanInput source="inStock" label="В наличии" defaultValue={true} />
                </Box>
                <RichTextInput source="description" label="Описание" sx={{ '& .tiptap': { minHeight: 400, maxHeight: 600, overflowY: 'auto' }, '& .ProseMirror': { minHeight: 400, maxHeight: 600, overflowY: 'auto' } }} />
                <Box display="flex" gap={2}>
                    <NumberInput source="reviewCount" label="Количество отзывов" />
                    <NumberInput source="rating" label="Рейтинг" />
                </Box>
            </FormTab>
            <FormTab label="Цена и Варианты">
                <Box display="flex" gap={2} alignItems="center">
                    <PriceInputs />
                </Box>
                <Box display="flex" gap={2} mt={2}>
                    <TextInput source="productCode" label="Код товара (Артикул)" fullWidth />
                    <TextInput source="groupId" label="ID группы (для вариантов)" fullWidth />
                </Box>
            </FormTab>
            <FormTab label="Фотографии" path="media">
                <ImageInput source="images" label="Загрузить изображения" accept={{ 'image/*': [] }} multiple>
                    <ImageField source="src" title="title" />
                </ImageInput>
            </FormTab>
            <FormTab label="Характеристики" path="specs">
                <SpecsInput />
            </FormTab>
            <FormTab label="Доп. товары" path="complementary">
                <Typography variant="h6" gutterBottom>Сопутствующие товары</Typography>
                <ReferenceArrayInput source="complementaryProductIds" reference="products" label="Выберите товары" perPage={100}>
                    <AutocompleteArrayInput optionText="title" fullWidth />
                </ReferenceArrayInput>
            </FormTab>
        </TabbedForm>
    </Create>
);
