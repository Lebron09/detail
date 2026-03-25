import {
    List,
    Create,
    SimpleForm,
    TextInput,
    AutocompleteInput,
    Edit,
    ImageField,
    ImageInput,
    Toolbar,
    SaveButton,
    DeleteButton,
    useRecordContext,
    NumberInput,
    BooleanInput,
    useListContext,
    useUpdate,
    useNotify,
    CreateButton,
    TopToolbar,
} from "react-admin";
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Avatar,
    CircularProgress,
    Tooltip,
    IconButton,
    Switch,
} from '@mui/material';
import DragHandleIcon from '@mui/icons-material/DragHandle';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ImageNotSupportedIcon from '@mui/icons-material/ImageNotSupported';
import * as LucideIcons from 'lucide-react';
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const iconChoices = Object.keys(LucideIcons)
    .filter(name => /^[A-Z]/.test(name) && name !== 'Icon')
    .map(name => ({ id: name, name }));

const IconOption = () => {
    const record = useRecordContext();
    if (!record || !record.id) return null;
    const IconComponent = (LucideIcons as any)[record.id];
    const isValidIcon = IconComponent && typeof IconComponent === 'object' && record.id !== 'Icon';
    return (
        <Box display="flex" alignItems="center" gap={1.5}>
            {isValidIcon ? <IconComponent size={20} /> : null}
            <Typography>{record.name || record.id}</Typography>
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
        <DeleteButton label="Удалить" size="large" />
    </Toolbar>
);

interface RowItem {
    id: number;
    name: string;
    icon?: string;
    image?: string;
    order: number;
    isActive: boolean;
    isPopular: boolean;
    productCount?: number;
}

const SortableRow = ({
    item,
    index,
    isDragOverlay = false,
    onToggleActive,
    onTogglePopular,
    updating,
}: {
    item: RowItem;
    index: number;
    isDragOverlay?: boolean;
    onToggleActive: (id: number, val: boolean) => void;
    onTogglePopular: (id: number, val: boolean) => void;
    updating: Set<number>;
}) => {
    const navigate = useNavigate();
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
    const IconComponent = item.icon ? (LucideIcons as any)[item.icon] : null;
    const isUpdating = updating.has(item.id);

    return (
        <TableRow
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            onClick={() => !isDragging && navigate(`/categories/${item.id}`)}
            sx={{
                opacity: isDragging ? 0.3 : 1,
                cursor: isDragging ? 'grabbing' : 'pointer',
                bgcolor: isDragOverlay ? 'background.paper' : (item.isActive ? 'inherit' : 'action.disabledBackground'),
                transition: 'opacity 0.15s, background-color 0.2s',
                '&:hover .drag-handle': { color: 'text.secondary' },
                '&:hover': { bgcolor: 'action.hover' },
            }}
        >
            {/* ─── Drag handle ─────────────────────── */}
            <TableCell width={40} sx={{ p: 0, pl: 0.5 }} onClick={e => e.stopPropagation()}>
                <Box
                    className="drag-handle"
                    {...attributes}
                    {...listeners}
                    sx={{
                        width: 32, height: 40,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: isDragOverlay ? 'grabbing' : 'grab',
                        color: 'text.disabled',
                        transition: 'color 0.15s',
                        '&:hover': { color: 'text.primary' },
                    }}
                >
                    <DragHandleIcon fontSize="small" />
                </Box>
            </TableCell>

            {/* ─── # порядок ───────────────────────── */}
            <TableCell width={36} sx={{ pr: 0 }} onClick={e => e.stopPropagation()}>
                <Typography variant="caption" color="text.disabled" fontWeight={700}>
                    {index + 1}
                </Typography>
            </TableCell>

            {/* ─── Иконка + Название + Товары ──────── */}
            <TableCell>
                <Box display="flex" alignItems="center" gap={1.5}>
                    <Box sx={{
                        width: 36, height: 36, borderRadius: 1.5,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        bgcolor: item.isPopular ? 'warning.main' : 'primary.main',
                        color: '#fff',
                        flexShrink: 0,
                        opacity: item.isActive ? 1 : 0.4,
                        transition: 'opacity 0.2s',
                    }}>
                        {IconComponent
                            ? <IconComponent size={18} />
                            : <Typography fontSize={12} fontWeight={700}>{item.name[0]}</Typography>
                        }
                    </Box>
                    <Box>
                        <Typography
                            fontSize={14} fontWeight={500}
                            sx={{ color: item.isActive ? 'text.primary' : 'text.disabled' }}
                        >
                            {item.name}
                        </Typography>
                        {item.icon && (
                            <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>
                                {item.icon}
                            </Typography>
                        )}
                    </Box>
                    {item.productCount !== undefined && item.productCount > 0 && (
                        <Chip
                            label={item.productCount}
                            size="small"
                            sx={{ ml: 0.5, height: 20, fontSize: 11, bgcolor: 'action.selected' }}
                        />
                    )}
                </Box>
            </TableCell>

            {/* ─── Фото ────────────────────────────── */}
            <TableCell width={58}>
                {item.image
                    ? <Avatar
                        variant="rounded"
                        src={item.image}
                        sx={{ width: 42, height: 42, borderRadius: 1.5, opacity: item.isActive ? 1 : 0.4, transition: 'opacity 0.2s' }}
                    />
                    : <Box sx={{
                        width: 42, height: 42, borderRadius: 1.5,
                        bgcolor: 'action.disabledBackground',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'text.disabled',
                    }}>
                        <ImageNotSupportedIcon sx={{ fontSize: 18 }} />
                    </Box>
                }
            </TableCell>

            {/* ─── Активна (тогл) ──────────────────── */}
            <TableCell width={110} onClick={e => e.stopPropagation()}>
                <Tooltip title={item.isActive ? 'Скрыть на сайте' : 'Показать на сайте'} placement="top">
                    <Box display="flex" alignItems="center" gap={0.5} sx={{ cursor: 'pointer' }}
                        onClick={() => !isUpdating && onToggleActive(item.id, !item.isActive)}
                    >
                        <Switch
                            checked={item.isActive}
                            size="small"
                            color="success"
                            disabled={isUpdating}
                            onChange={e => { e.stopPropagation(); onToggleActive(item.id, e.target.checked); }}
                        />
                        <Typography variant="caption" color={item.isActive ? 'success.main' : 'text.disabled'} fontWeight={600}>
                            {item.isActive ? 'Видна' : 'Скрыта'}
                        </Typography>
                    </Box>
                </Tooltip>
            </TableCell>

            {/* ─── Популярная (тогл) ───────────────── */}
            <TableCell width={56} onClick={e => e.stopPropagation()} sx={{ pr: 0 }}>
                <Tooltip title={item.isPopular ? 'Убрать акцент' : 'Поставить акцент (популярная)'} placement="top">
                    <span>
                        <IconButton
                            size="small"
                            disabled={isUpdating}
                            onClick={() => onTogglePopular(item.id, !item.isPopular)}
                            sx={{ color: item.isPopular ? 'warning.main' : 'text.disabled', transition: 'color 0.15s' }}
                        >
                            {item.isPopular ? <StarIcon fontSize="small" /> : <StarBorderIcon fontSize="small" />}
                        </IconButton>
                    </span>
                </Tooltip>
            </TableCell>

        </TableRow>
    );
};

const CategorySortableTable = () => {
    const { data, isLoading, refetch } = useListContext();
    const [update] = useUpdate();
    const notify = useNotify();

    const [items, setItems] = useState<RowItem[]>([]);
    const [activeId, setActiveId] = useState<number | null>(null);
    const [reorderSaving, setReorderSaving] = useState(false);
    const [updatingIds, setUpdatingIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        if (data) setItems([...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
    }, [data]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    );

    const handleToggleField = useCallback(async (id: number, field: 'isActive' | 'isPopular', value: boolean) => {
        setUpdatingIds(prev => new Set(prev).add(id));
        setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
        try {
            await update('categories', { id, data: { [field]: value } }, { returnPromise: true, mutationMode: 'pessimistic' });
        } catch {
            setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: !value } : i));
            notify('Ошибка при обновлении', { type: 'error' });
        } finally {
            setUpdatingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
        }
    }, [update, notify]);

    const handleDragEnd = async (event: any) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over || active.id === over.id) return;

        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        const newItems = arrayMove(items, oldIndex, newIndex);
        setItems(newItems);
        setReorderSaving(true);

        try {
            await Promise.all(
                newItems.map((item, index) =>
                    update('categories', { id: item.id, data: { order: index } }, { returnPromise: true, mutationMode: 'pessimistic' })
                )
            );
            notify('Порядок сохранён', { type: 'success', autoHideDuration: 2000 });
            refetch();
        } catch {
            notify('Ошибка при сохранении порядка', { type: 'error' });
            refetch();
        } finally {
            setReorderSaving(false);
        }
    };

    const activeItem = items.find(i => i.id === activeId);
    const activeCount = items.filter(i => i.isActive).length;
    const popularCount = items.filter(i => i.isPopular).length;

    if (isLoading) return (
        <Box display="flex" justifyContent="center" p={6}>
            <CircularProgress />
        </Box>
    );

    return (
        <Box>
            {/* ─── Статистика ─────────────────────── */}
            <Box display="flex" gap={1.5} mb={2} flexWrap="wrap">
                <Chip
                    icon={<VisibilityIcon sx={{ fontSize: '14px !important' }} />}
                    label={`${activeCount} активных из ${items.length}`}
                    size="small" color="success" variant="outlined"
                />
                <Chip
                    icon={<StarIcon sx={{ fontSize: '14px !important' }} />}
                    label={`${popularCount} популярных`}
                    size="small" color="warning" variant="outlined"
                />
                {reorderSaving && (
                    <Chip
                        icon={<CircularProgress size={10} />}
                        label="Сохраняем порядок..."
                        size="small" variant="outlined"
                    />
                )}
            </Box>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={e => setActiveId(e.active.id as number)}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveId(null)}
            >
                <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
                    <TableContainer component={Paper} elevation={0} variant="outlined" sx={{ borderRadius: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                    <TableCell width={40} />
                                    <TableCell width={36} sx={{ fontWeight: 700, fontSize: 11, color: 'text.disabled', pr: 0 }}>#</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary' }}>Категория</TableCell>
                                    <TableCell width={58} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary' }}>Фото</TableCell>
                                    <TableCell width={110} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary' }}>Видимость</TableCell>
                                    <TableCell width={56} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary' }}>Акцент</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.map((item, index) => (
                                    <SortableRow
                                        key={item.id}
                                        item={item}
                                        index={index}
                                        onToggleActive={(id, val) => handleToggleField(id, 'isActive', val)}
                                        onTogglePopular={(id, val) => handleToggleField(id, 'isPopular', val)}
                                        updating={updatingIds}
                                    />
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </SortableContext>

                <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>
                    {activeItem ? (
                        <TableContainer component={Paper} elevation={6} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                            <Table size="small">
                                <TableBody>
                                    <SortableRow
                                        item={activeItem}
                                        index={items.findIndex(i => i.id === activeItem.id)}
                                        isDragOverlay
                                        onToggleActive={() => {}}
                                        onTogglePopular={() => {}}
                                        updating={new Set()}
                                    />
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : null}
                </DragOverlay>
            </DndContext>
        </Box>
    );
};

const ListActions = () => (
    <TopToolbar>
        <CreateButton label="Добавить категорию" variant="contained" />
    </TopToolbar>
);

export const CategoryList = () => (
    <List
        sort={{ field: 'order', order: 'ASC' }}
        pagination={false}
        actions={<ListActions />}
        title="Категории"
    >
        <CategorySortableTable />
    </List>
);

export const CategoryCreate = () => (
    <Create title="Новая категория">
        <SimpleForm toolbar={<CustomToolbar />}>
            <TextInput source="name" label="Название" fullWidth />
            <NumberInput source="order" label="Порядок (0 = первый)" defaultValue={0} fullWidth />
            <BooleanInput source="isActive" label="Показывать на сайте" defaultValue={true} />
            <BooleanInput source="isPopular" label="Популярная — выделять акцентом" defaultValue={false} />
            <AutocompleteInput
                source="icon"
                label="Иконка (поиск по-английски, напр. Laptop, Phone)"
                choices={iconChoices}
                optionText={<IconOption />}
                inputText={(choice) => choice.name}
                matchSuggestion={(filterValue, choice) =>
                    choice.name.toLowerCase().includes(filterValue.toLowerCase())
                }
                fullWidth
            />
            <ImageInput source="image" label="Изображение категории" accept={{ 'image/*': [] }}>
                <ImageField source="src" title="title" />
            </ImageInput>
        </SimpleForm>
    </Create>
);

export const CategoryEdit = () => (
    <Edit title="Редактирование категории">
        <SimpleForm toolbar={<CustomToolbar />}>
            <TextInput source="name" label="Название" fullWidth />
            <NumberInput source="order" label="Порядок (0 = первый)" fullWidth />
            <BooleanInput source="isActive" label="Показывать на сайте" />
            <BooleanInput source="isPopular" label="Популярная — выделять акцентом" />
            <AutocompleteInput
                source="icon"
                label="Иконка (поиск по-английски, напр. Laptop, Phone)"
                choices={iconChoices}
                optionText={<IconOption />}
                inputText={(choice) => choice.name}
                matchSuggestion={(filterValue, choice) =>
                    choice.name.toLowerCase().includes(filterValue.toLowerCase())
                }
                fullWidth
            />
            <ImageInput source="image" label="Изображение категории" accept={{ 'image/*': [] }}>
                <ImageField source="src" title="title" />
            </ImageInput>
        </SimpleForm>
    </Edit>
);
