import {
    List,
    Datagrid,
    TextField,
    EditButton,
    Edit,
    SimpleForm,
    TextInput,
    BooleanInput,
    Create,
    DateInput,
    ImageField,
    ImageInput,
    required,
    FunctionField,
    Toolbar,
    SaveButton,
    FormDataConsumer
} from "react-admin";
import { Avatar, Chip, Box, Typography, Card, ButtonBase, Slider } from "@mui/material";
import { useInput } from "react-admin";
import { useState, useEffect } from "react";

export const PromoList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="title" label="Заголовок" />
            <FunctionField
                label="Изображение"
                render={(record: any) => {
                    const img = record.image;
                    const src = typeof img === 'string' ? img : img?.src;
                    return src ? (
                        <Avatar
                            src={src}
                            alt={record.title}
                            variant="rounded"
                            sx={{ width: 100, height: 50, bgcolor: 'transparent', objectFit: 'cover' }}
                        />
                    ) : <Avatar variant="rounded" sx={{ width: 100, height: 50 }}>Нет</Avatar>;
                }}
            />
            <FunctionField
                label="Статус"
                render={(record: any) => (
                    <Chip
                        label={record.isActive ? "Активен" : "Отключен"}
                        color={record.isActive ? "success" : "default"}
                        size="small"
                    />
                )}
            />
            <TextField source="startDate" label="Начало" />
            <TextField source="endDate" label="Конец" />
            <EditButton />
        </Datagrid>
    </List>
);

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

// Вспомогательная функция маппинга Tailwind-градиента в CSS для Live Preview
const mapTailwindGradientToCSS = (twClass: string) => {
    if (!twClass) return '#3f3f46';

    // Простой маппер для популярных цветов (from-X to-Y)
    const colorMap: Record<string, string> = {
        'blue-500': '#3b82f6', 'blue-600': '#2563eb', 'blue-900': '#1e3a8a',
        'purple-500': '#a855f7', 'purple-900': '#581c87',
        'red-500': '#ef4444', 'red-900': '#7f1d1d',
        'orange-500': '#f97316', 'orange-900': '#7c2d12',
        'emerald-500': '#10b981', 'emerald-900': '#064e3b',
        'gray-500': '#71717a', 'gray-900': '#18181b',
        'color-500': '#FF5500', 'color-900': '#cc4400',
        'black': '#000000',
        'white': '#ffffff',
    };

    let fromColor = '#3f3f46';
    let toColor = '#18181b';

    // Поддержка стандартных классов и HEX вида from-[#ff0000]
    const fromMatch = twClass.match(/from-(?:\[([^\]]+)\]|([a-z0-9-]+))/);
    const toMatch = twClass.match(/to-(?:\[([^\]]+)\]|([a-z0-9-]+))/);

    if (fromMatch) {
        if (fromMatch[1]) fromColor = fromMatch[1]; // Custom HEX
        else if (fromMatch[2] && colorMap[fromMatch[2]]) fromColor = colorMap[fromMatch[2]]; // Preset
    }

    if (toMatch) {
        if (toMatch[1]) toColor = toMatch[1]; // Custom HEX
        else if (toMatch[2] && colorMap[toMatch[2]]) toColor = colorMap[toMatch[2]]; // Preset
    }

    return `linear-gradient(to right, ${fromColor}, ${toColor})`;
};

// Компонент Live Preview Баннера
const PromoPreview = ({ formData }: { formData: any }) => {
    const { title, description, badge, gradient, image, imagePositionX = 80, imagePositionY = 50 } = formData;
    const bgCss = mapTailwindGradientToCSS(gradient);

    // Пытаемся взять src картинки. В react-admin ImageInput кладет объект { src: 'blob:...' } до отправки
    const imgSrc = typeof image === 'string' ? image : (image?.src || null);

    return (
        <Box sx={{ position: 'sticky', top: 90 }}>
            <Typography variant="h6" gutterBottom color="textSecondary" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', marginRight: 8, animation: 'pulse 2s infinite' }} />
                Live Preview
            </Typography>
            <Card sx={{
                borderRadius: 4,
                overflow: 'hidden',
                position: 'relative',
                height: 280,
                width: '100%',
                background: bgCss,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                p: 4,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                transition: 'all 0.3s ease'
            }}>
                {imgSrc && (
                    <Box sx={{
                        position: 'absolute',
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundImage: `url(${imgSrc})`,
                        backgroundSize: 'cover',
                        backgroundPosition: `${imagePositionX}% ${imagePositionY}%`,
                        backgroundRepeat: 'no-repeat',
                        zIndex: 0,
                        opacity: 1
                    }} />
                )}

                {/* Overlay для лучшей читаемости текста */}
                <Box sx={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'linear-gradient(to right, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)',
                    zIndex: 1,
                    pointerEvents: 'none'
                }} />

                <Box position="relative" zIndex={2} maxWidth="70%">
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.5, backgroundColor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', borderRadius: 4, mb: 2 }}>
                        <Typography variant="caption" fontWeight="bold" color="white" sx={{ letterSpacing: 1, textTransform: 'uppercase' }}>
                            {badge || 'Хит продаж'}
                        </Typography>
                    </Box>
                    <Typography variant="h4" fontWeight={900} color="white" gutterBottom sx={{
                        textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                        lineHeight: 1.2
                    }}>
                        {title || 'Заголовок по умолчанию'}
                    </Typography>
                    <Typography variant="body1" color="rgba(255,255,255,0.8)" sx={{
                        textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                    }}>
                        {description || 'Здесь будет выведено описание вашего невероятного предложения...'}
                    </Typography>
                </Box>
            </Card>
        </Box>
    );
};

// Интерактивный ползунок для координат X/Y
const SliderInput = ({ source, label, defaultValue = 50 }: { source: string, label: string, defaultValue?: number }) => {
    const { field } = useInput({ source, defaultValue });

    return (
        <Box sx={{ mb: 1, mt: 1 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom fontWeight="medium" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{label}</span>
                <span style={{ color: '#FF5500', fontWeight: 'bold' }}>{typeof field.value === 'number' ? field.value : defaultValue}%</span>
            </Typography>
            <Slider
                value={typeof field.value === 'number' ? field.value : defaultValue}
                onChange={(_, newValue) => field.onChange(newValue)}
                min={0}
                max={100}
                sx={{
                    color: '#FF5500',
                    height: 6,
                    '& .MuiSlider-thumb': {
                        width: 20,
                        height: 20,
                        '&:hover, &.Mui-focusVisible': { boxShadow: '0px 0px 0px 8px rgba(255, 85, 0, 0.16)' },
                    },
                    '& .MuiSlider-track': { border: 'none' }
                }}
            />
        </Box>
    );
};

// Предустановленные крутые градиенты для маркетологов
const GRADIENT_OPTIONS = [
    { label: 'Фирменный Техно', value: 'from-orange-500 to-orange-900', css: 'linear-gradient(to right, #f97316, #7c2d12)' },
    { label: 'Океан', value: 'from-blue-500 to-blue-900', css: 'linear-gradient(to right, #3b82f6, #1e3a8a)' },
    { label: 'Неон', value: 'from-purple-500 to-purple-900', css: 'linear-gradient(to right, #a855f7, #581c87)' },
    { label: 'Кровавый Закат', value: 'from-red-500 to-red-900', css: 'linear-gradient(to right, #ef4444, #7f1d1d)' },
    { label: 'Изумруд', value: 'from-emerald-500 to-emerald-900', css: 'linear-gradient(to right, #10b981, #064e3b)' },
    { label: 'Тёмный Металл', value: 'from-gray-500 to-gray-900', css: 'linear-gradient(to right, #71717a, #18181b)' },
    { label: 'Черная Дыра', value: 'from-black to-gray-900', css: 'linear-gradient(to right, #000000, #111827)' },
];

// Кастомный компонент ввода (Gradient Picker)
const GradientPickerInput = ({ source, label }: { source: string, label: string }) => {
    const { field } = useInput({ source });

    const [isCustomMode, setIsCustomMode] = useState(false);

    // Парсим текущие цвета, если они кастомные (HEX)
    const customFromMatch = field.value?.match(/from-\[([^\]]+)\]/);
    const customToMatch = field.value?.match(/to-\[([^\]]+)\]/);

    const customFrom = customFromMatch ? customFromMatch[1] : '#FF5500';
    const customTo = customToMatch ? customToMatch[1] : '#18181b';

    // Автоматически включаем кастомный режим, если значение - не из пресетов
    useEffect(() => {
        if (field.value && !GRADIENT_OPTIONS.some(g => g.value === field.value)) {
            setIsCustomMode(true);
        }
    }, [field.value]);

    const handleCustomChange = (type: 'from' | 'to', color: string) => {
        const newFrom = type === 'from' ? color : customFrom;
        const newTo = type === 'to' ? color : customTo;
        field.onChange(`from-[${newFrom}] to-[${newTo}]`);
        setIsCustomMode(true);
    };

    return (
        <Box sx={{ mb: 3, mt: 2 }}>
            <Typography variant="subtitle2" color="textSecondary" gutterBottom display="block" sx={{ mb: 1.5 }}>
                {label}
            </Typography>
            <Box display="flex" gap={1.5} flexWrap="wrap" mb={2}>
                {GRADIENT_OPTIONS.map((grad) => (
                    <ButtonBase
                        key={grad.value}
                        onClick={() => {
                            field.onChange(grad.value);
                            setIsCustomMode(false);
                        }}
                        sx={{
                            width: 42,
                            height: 42,
                            borderRadius: '50%',
                            background: grad.css,
                            border: field.value === grad.value && !isCustomMode ? '3px solid #fff' : '3px solid transparent',
                            boxShadow: field.value === grad.value && !isCustomMode ? '0 0 0 2px #FF5500, 0 4px 10px rgba(0,0,0,0.3)' : '0 2px 5px rgba(0,0,0,0.2)',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                transform: 'scale(1.15) translateY(-2px)',
                                boxShadow: '0 8px 15px rgba(0,0,0,0.4)',
                            }
                        }}
                        title={grad.label}
                    />
                ))}

                {/* Кастомный пикер (кнопка включения) */}
                <ButtonBase
                    onClick={() => setIsCustomMode(true)}
                    sx={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        background: 'conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                        border: isCustomMode ? '3px solid #fff' : '3px solid transparent',
                        boxShadow: isCustomMode ? '0 0 0 2px #FF5500, 0 4px 10px rgba(0,0,0,0.3)' : '0 2px 5px rgba(0,0,0,0.2)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            transform: 'scale(1.15) translateY(-2px)',
                            boxShadow: '0 8px 15px rgba(0,0,0,0.4)',
                        },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: 24,
                        textShadow: '0 1px 3px rgba(0,0,0,0.8)'
                    }}
                    title="Создать свой градиент"
                >
                    +
                </ButtonBase>
            </Box>

            {/* Панель кастомного пикера */}
            {isCustomMode && (
                <Card sx={{ p: 2, mb: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Typography variant="body2" gutterBottom color="textSecondary">Создайте уникальный микс цветов (свой градиент):</Typography>
                    <Box display="flex" gap={2} alignItems="center" mt={1}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <input
                                type="color"
                                value={customFrom}
                                onChange={(e) => handleCustomChange('from', e.target.value)}
                                style={{
                                    border: 'none', padding: 0, width: 36, height: 36, borderRadius: 8, cursor: 'pointer', background: 'none'
                                }}
                            />
                            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{customFrom}</Typography>
                        </Box>
                        <Typography color="textSecondary">→</Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                            <input
                                type="color"
                                value={customTo}
                                onChange={(e) => handleCustomChange('to', e.target.value)}
                                style={{
                                    border: 'none', padding: 0, width: 36, height: 36, borderRadius: 8, cursor: 'pointer', background: 'none'
                                }}
                            />
                            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{customTo}</Typography>
                        </Box>
                    </Box>
                </Card>
            )}

            {/* Поле для гуру, если они хотят ввести кастомный класс */}
            <TextInput
                source={source}
                fullWidth
                label={isCustomMode ? "Сгенерированный Tailwind класс" : "Или введите Tailwind класс вручную"}
                helperText={isCustomMode ? "Класс автоматически генерируется из выбранных цветов" : "Например: from-pink-500 to-violet-900"}
                size="small"
                sx={{ mt: 1 }}
            />
        </Box>
    );
};

// Общая форма (Используется и в Create, и в Edit)
const PromoFormContent = () => (
    <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '7fr 5fr' }} gap={4} sx={{ mt: 1, px: 2, pb: 2 }}>
        {/* Левая колонка (Настройки) */}
        <Box>
            <Card sx={{ p: 3, borderRadius: 3, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <Typography variant="h6" sx={{ mb: 3 }}>Контент баннера</Typography>
                <TextInput source="title" validate={required()} fullWidth label="Заголовок" sx={{ mb: 2 }} />
                <TextInput source="description" multiline rows={3} fullWidth label="Описание" sx={{ mb: 2 }} />
                <TextInput source="badge" fullWidth label="Бейдж / Тег (например, 'Хит продаж')" sx={{ mb: 2 }} />
                <TextInput source="link" fullWidth label="URL Ссылка (при клике)" sx={{ mt: 1 }} />
            </Card>

            <Card sx={{ p: 3, borderRadius: 3, mt: 3, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <Typography variant="h6" sx={{ mb: 3 }}>Медиа и Стилизация</Typography>
                <ImageInput source="image" label="Загрузите изображение" accept={{ 'image/*': [] }} sx={{ mb: 1 }}>
                    <ImageField source="src" title="title" />
                </ImageInput>

                <Box sx={{ mb: 3, p: 2, bgcolor: 'rgba(0,0,0,0.02)', borderRadius: 2, border: '1px solid rgba(0,0,0,0.05)' }}>
                    <Typography variant="subtitle2" gutterBottom color="textPrimary">Позиция картинки (Фокус)</Typography>
                    <Box display="flex" gap={4}>
                        <Box flex={1}>
                            <SliderInput source="imagePositionX" label="Горизонталь (X)" defaultValue={80} />
                        </Box>
                        <Box flex={1}>
                            <SliderInput source="imagePositionY" label="Вертикаль (Y)" defaultValue={50} />
                        </Box>
                    </Box>
                </Box>

                <GradientPickerInput source="gradient" label="Цветовая тема (Градиент) *" />
            </Card>

            <Card sx={{ p: 3, borderRadius: 3, mt: 3, mb: 3, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <Typography variant="h6" sx={{ mb: 3 }}>Правила показа</Typography>
                <Box display="flex" gap={2}>
                    <DateInput source="startDate" label="Дата начала" fullWidth />
                    <DateInput source="endDate" label="Дата окончания" fullWidth />
                </Box>
                <BooleanInput source="isActive" label="Баннер активен на сайте" sx={{ mt: 2 }} />
            </Card>
        </Box>

        {/* Правая колонка (Live Preview) */}
        <Box>
            <FormDataConsumer>
                {({ formData, ...rest }) => <PromoPreview formData={formData} {...rest} />}
            </FormDataConsumer>
        </Box>
    </Box>
);

export const PromoEdit = () => (
    <Edit mutationMode="pessimistic" title="Редактирование WOW-Баннера">
        <SimpleForm toolbar={<CustomToolbar />} sx={{ '& .MuiCard-root': { boxShadow: 'none' } }}>
            <PromoFormContent />
        </SimpleForm>
    </Edit>
);

export const PromoCreate = () => (
    <Create title="Создание нового WOW-Баннера">
        <SimpleForm toolbar={<CustomToolbar />} sx={{ '& .MuiCard-root': { boxShadow: 'none' } }}>
            <PromoFormContent />
        </SimpleForm>
    </Create>
);
