import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    IconButton,
    TextField,
    Chip,
    CircularProgress,
    Alert,
    Divider,
    Paper,
    Tooltip,
    Autocomplete,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Badge,
} from "@mui/material";
import { useNotify } from "react-admin";
import DragHandleIcon from "@mui/icons-material/DragHandle";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import FilterListIcon from "@mui/icons-material/FilterList";
import InfoIcon from "@mui/icons-material/Info";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragOverlay } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// ── Types ─────────────────────────────────────────────────────────────────────

interface FilterEntry {
    id: string; // unique key for DnD (same as specKey)
    specKey: string; // key from backend specs (e.g. "Оперативная память")
    label: string; // Russian label shown to user
}

interface CategoryConfig {
    slug: string;
    name: string;
    filters: FilterEntry[];
}

interface AvailableSpec {
    key: string;
    label: string;
    values: string[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getToken(): string {
    return JSON.parse(localStorage.getItem("auth") || "{}").access_token || "";
}

async function fetchCategories() {
    const res = await fetch(`${apiUrl}/categories?limit=100`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error("Failed to load categories");
    const json = await res.json();
    return (Array.isArray(json) ? json : json.data) as { id: number; name: string; slug?: string }[];
}

async function fetchAvailableSpecs(categorySlug: string): Promise<AvailableSpec[]> {
    const res = await fetch(`${apiUrl}/products/filters?category=${categorySlug}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.specs || []) as AvailableSpec[];
}

async function fetchStoredConfig(): Promise<Record<string, FilterEntry[]>> {
    const res = await fetch(`${apiUrl}/settings`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) return {};
    const json = await res.json();
    try {
        return json.categoryFilterConfig ? JSON.parse(json.categoryFilterConfig) : {};
    } catch {
        return {};
    }
}

async function saveConfig(config: Record<string, FilterEntry[]>): Promise<void> {
    const res = await fetch(`${apiUrl}/settings`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ categoryFilterConfig: JSON.stringify(config) }),
    });
    if (!res.ok) throw new Error("Failed to save");
}

// ── Sortable Filter Row ────────────────────────────────────────────────────────

function SortableFilterRow({
    entry,
    availableSpecs,
    onChange,
    onDelete,
    isDragOverlay = false,
}: {
    entry: FilterEntry;
    availableSpecs: AvailableSpec[];
    onChange: (updated: FilterEntry) => void;
    onDelete: () => void;
    isDragOverlay?: boolean;
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: entry.id });

    const specOptions = availableSpecs.map((s) => s.key);

    return (
        <Paper
            ref={setNodeRef}
            elevation={isDragOverlay ? 8 : isDragging ? 0 : 1}
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                p: 1.5,
                mb: 1,
                borderRadius: 2,
                opacity: isDragging ? 0.3 : 1,
                transform: CSS.Transform.toString(transform),
                transition,
                bgcolor: isDragOverlay ? "background.paper" : "background.paper",
                border: "1px solid",
                borderColor: "divider",
            }}
        >
            {/* Drag Handle */}
            <Box
                {...attributes}
                {...listeners}
                sx={{
                    cursor: isDragOverlay ? "grabbing" : "grab",
                    color: "text.disabled",
                    display: "flex",
                    alignItems: "center",
                    "&:hover": { color: "text.secondary" },
                    flexShrink: 0,
                }}
            >
                <DragHandleIcon fontSize="small" />
            </Box>

            {/* Spec Key selector */}
            <Autocomplete
                value={entry.specKey}
                onChange={(_, val) => {
                    if (val) onChange({ ...entry, specKey: val, id: val });
                }}
                options={specOptions}
                freeSolo
                size="small"
                sx={{ flex: 1.5 }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label="Ключ из базы (spec key)"
                        placeholder="Например: Оперативная память"
                        variant="outlined"
                        size="small"
                    />
                )}
            />

            {/* Label */}
            <TextField
                size="small"
                label="Отображаемое название"
                value={entry.label}
                onChange={(e) => onChange({ ...entry, label: e.target.value })}
                placeholder="Оперативная память"
                sx={{ flex: 1.5 }}
            />

            {/* Delete */}
            <Tooltip title="Удалить фильтр">
                <IconButton size="small" color="error" onClick={onDelete}>
                    <DeleteIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        </Paper>
    );
}

// ── Category Panel ─────────────────────────────────────────────────────────────

function CategoryPanel({
    category,
    filters,
    onFiltersChange,
}: {
    category: { slug: string; name: string };
    filters: FilterEntry[];
    onFiltersChange: (slug: string, filters: FilterEntry[]) => void;
}) {
    const [specs, setSpecs] = useState<AvailableSpec[]>([]);
    const [loadingSpecs, setLoadingSpecs] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [expanded, setExpanded] = useState(false);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

    const loadSpecs = useCallback(async () => {
        if (specs.length > 0 || loadingSpecs) return;
        setLoadingSpecs(true);
        try {
            const data = await fetchAvailableSpecs(category.slug);
            setSpecs(data);
        } finally {
            setLoadingSpecs(false);
        }
    }, [category.slug, specs.length, loadingSpecs]);

    const handleExpand = (_: any, isExpanded: boolean) => {
        setExpanded(isExpanded);
        if (isExpanded) loadSpecs();
    };

    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over || active.id === over.id) return;
        const oldIdx = filters.findIndex((f) => f.id === active.id);
        const newIdx = filters.findIndex((f) => f.id === over.id);
        onFiltersChange(category.slug, arrayMove(filters, oldIdx, newIdx));
    };

    const addFilter = () => {
        const newEntry: FilterEntry = {
            id: `new-${Date.now()}`,
            specKey: "",
            label: "",
        };
        onFiltersChange(category.slug, [...filters, newEntry]);
        if (!expanded) setExpanded(true);
        loadSpecs();
    };

    const updateFilter = (index: number, updated: FilterEntry) => {
        const next = [...filters];
        next[index] = updated;
        onFiltersChange(category.slug, next);
    };

    const deleteFilter = (index: number) => {
        onFiltersChange(category.slug, filters.filter((_, i) => i !== index));
    };

    const activeEntry = filters.find((f) => f.id === activeId);

    return (
        <Accordion
            expanded={expanded}
            onChange={handleExpand}
            sx={{ mb: 1, borderRadius: "12px !important", "&:before": { display: "none" }, border: "1px solid", borderColor: "divider" }}
            elevation={0}
        >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" gap={2} width="100%">
                    <FilterListIcon sx={{ color: "primary.main", fontSize: 20 }} />
                    <Typography fontWeight={600}>{category.name}</Typography>
                    <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                        /{category.slug}
                    </Typography>
                    <Box flex={1} />
                    <Badge
                        badgeContent={filters.length}
                        color={filters.length > 0 ? "primary" : "default"}
                        sx={{ mr: 2 }}
                    >
                        <Chip
                            label={filters.length > 0 ? "настроено" : "не настроено"}
                            size="small"
                            color={filters.length > 0 ? "success" : "default"}
                            variant="outlined"
                        />
                    </Badge>
                </Box>
            </AccordionSummary>

            <AccordionDetails sx={{ pt: 0 }}>
                {loadingSpecs && (
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                        <CircularProgress size={16} />
                        <Typography variant="caption" color="text.secondary">
                            Загружаем доступные характеристики из базы...
                        </Typography>
                    </Box>
                )}

                {specs.length > 0 && (
                    <Alert
                        severity="info"
                        icon={<InfoIcon fontSize="small" />}
                        sx={{ mb: 2, fontSize: 12 }}
                    >
                        Доступные ключи в базе: {specs.map((s) => s.key).join(", ")}
                    </Alert>
                )}

                {filters.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Нет настроенных фильтров. Будут показаны все характеристики из базы.
                    </Typography>
                ) : (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragStart={(e) => setActiveId(e.active.id as string)}
                        onDragEnd={handleDragEnd}
                        onDragCancel={() => setActiveId(null)}
                    >
                        <SortableContext items={filters.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                            {filters.map((entry, idx) => (
                                <SortableFilterRow
                                    key={entry.id}
                                    entry={entry}
                                    availableSpecs={specs}
                                    onChange={(updated) => updateFilter(idx, updated)}
                                    onDelete={() => deleteFilter(idx)}
                                />
                            ))}
                        </SortableContext>
                        <DragOverlay dropAnimation={{ duration: 150, easing: "ease" }}>
                            {activeEntry && (
                                <SortableFilterRow
                                    entry={activeEntry}
                                    availableSpecs={specs}
                                    onChange={() => { }}
                                    onDelete={() => { }}
                                    isDragOverlay
                                />
                            )}
                        </DragOverlay>
                    </DndContext>
                )}

                <Button
                    startIcon={<AddIcon />}
                    variant="outlined"
                    size="small"
                    onClick={addFilter}
                    sx={{ borderStyle: "dashed" }}
                >
                    Добавить фильтр
                </Button>
            </AccordionDetails>
        </Accordion>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export function CategoryFilters() {
    const notify = useNotify();
    const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
    const [config, setConfig] = useState<Record<string, FilterEntry[]>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [cats, stored] = await Promise.all([fetchCategories(), fetchStoredConfig()]);
                const mapped = cats
                    .filter((c) => c.slug)
                    .map((c) => ({ slug: c.slug!, name: c.name }));
                setCategories(mapped);
                setConfig(stored);
            } catch (e) {
                notify("Ошибка загрузки", { type: "error" });
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [notify]);

    const handleFiltersChange = useCallback(
        (slug: string, filters: FilterEntry[]) => {
            setConfig((prev) => ({ ...prev, [slug]: filters }));
            setDirty(true);
        },
        []
    );

    const handleSave = async () => {
        setSaving(true);
        try {
            await saveConfig(config);
            notify("Конфиг фильтров сохранён", { type: "success" });
            setDirty(false);
        } catch {
            notify("Ошибка при сохранении", { type: "error" });
        } finally {
            setSaving(false);
        }
    };

    const handleReset = async () => {
        setLoading(true);
        try {
            const stored = await fetchStoredConfig();
            setConfig(stored);
            setDirty(false);
        } finally {
            setLoading(false);
        }
    };

    const totalConfigured = Object.values(config).filter((v) => v.length > 0).length;

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 900, mx: "auto", py: 3, px: 2 }}>
            {/* Header */}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Фильтры по категориям
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Настройте какие фильтры отображать для каждой категории в каталоге
                    </Typography>
                </Box>
                <Box display="flex" gap={1.5} alignItems="center">
                    {dirty && (
                        <Chip label="Есть несохранённые изменения" color="warning" size="small" />
                    )}
                    <Chip
                        label={`${totalConfigured} из ${categories.length} настроено`}
                        color={totalConfigured > 0 ? "primary" : "default"}
                        variant="outlined"
                    />
                    <Button
                        startIcon={<RestartAltIcon />}
                        variant="outlined"
                        color="inherit"
                        onClick={handleReset}
                        disabled={saving}
                    >
                        Сбросить
                    </Button>
                    <Button
                        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                        variant="contained"
                        color="primary"
                        onClick={handleSave}
                        disabled={saving || !dirty}
                    >
                        Сохранить всё
                    </Button>
                </Box>
            </Box>

            <Alert severity="info" sx={{ mb: 3 }}>
                <strong>Как это работает:</strong> Для каждой категории укажите список ключей характеристик, которые будут показаны в фильтрах на сайте. Порядок строк = порядок фильтров в сайдбаре. Нажмите на категорию чтобы раскрыть редактор — доступные ключи подгружаются из базы автоматически.
            </Alert>

            <Divider sx={{ mb: 2 }} />

            {/* Category list */}
            {categories.map((cat) => (
                <CategoryPanel
                    key={cat.slug}
                    category={cat}
                    filters={config[cat.slug] || []}
                    onFiltersChange={handleFiltersChange}
                />
            ))}

            {/* Bottom save button */}
            {dirty && (
                <Box
                    position="sticky"
                    bottom={16}
                    display="flex"
                    justifyContent="flex-end"
                    mt={3}
                >
                    <Button
                        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                        variant="contained"
                        color="primary"
                        size="large"
                        onClick={handleSave}
                        disabled={saving}
                        sx={{ boxShadow: 6, borderRadius: 3, px: 4 }}
                    >
                        Сохранить изменения
                    </Button>
                </Box>
            )}
        </Box>
    );
}
