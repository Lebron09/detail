import {
    List,
    Datagrid,
    TextField,
    EditButton,
    Edit,
    Create,
    SimpleForm,
    TextInput,
    BooleanInput,
    SelectInput,
    NumberInput,
    ArrayInput,
    SimpleFormIterator,
    ReferenceArrayInput,
    SelectArrayInput,
    ReferenceInput,
    AutocompleteInput,
    BooleanField,
    FunctionField,
} from 'react-admin';
import { useFormContext } from 'react-hook-form';
import { useState } from 'react';
import {
    Box, Typography, Divider, Button,
    Chip, Tooltip, Collapse, Alert, Paper
} from '@mui/material';
import { RichTextInput } from 'ra-input-rich-text';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FlashOnIcon from '@mui/icons-material/FlashOn';

// ─── Шаблоны готовых пунктов гарантии ────────────────────────────────────────

const WARRANTY_TEMPLATES = [
    {
        id: 'base',
        label: 'Базовая гарантия',
        color: '#6366f1',
        data: {
            title: 'Базовая гарантия',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: true,
            isActive: true,
            order: 0,
            description: `<ul>
  <li>Диагностика</li>
  <li>Перепад напряжения</li>
  <li>Переустановка ОС</li>
  <li>Безлимитные консультации</li>
  <li>Число обращений — 1</li>
</ul>`,
        },
    },
    {
        id: 'extended',
        label: 'Расширенная гарантия',
        color: '#8b5cf6',
        data: {
            title: 'Расширенная гарантия',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: false,
            isActive: true,
            order: 1,
            description: `<ul>
  <li>Механические повреждения</li>
  <li>Попадание жидкости</li>
  <li>Диагностика</li>
  <li>Перепад напряжения</li>
  <li>Переустановка ОС</li>
  <li>Курьер в обе стороны</li>
  <li>Безлимитные консультации</li>
  <li>Приоритетная очередь</li>
  <li>Число обращений — 1</li>
</ul>`,
        },
    },
    {
        id: 'premium',
        label: 'Максимальная гарантия',
        color: '#f59e0b',
        data: {
            title: 'Максимальная гарантия',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: false,
            isActive: true,
            order: 2,
            description: `<ul>
  <li>Механические повреждения</li>
  <li>Попадание жидкости</li>
  <li>Диагностика</li>
  <li>Перепад напряжения</li>
  <li>Переустановка ОС</li>
  <li>Курьер в обе стороны</li>
  <li>Безлимитные консультации</li>
  <li>Приоритетная очередь</li>
  <li>Сертификат на новый товар — до 70%</li>
  <li>Число обращений — 1</li>
</ul>`,
        },
    },
];

const SERVICE_TEMPLATES = [
    {
        id: 'setup',
        label: 'Настройка устройства',
        color: '#10b981',
        data: {
            title: 'Настройка устройства',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: false,
            isActive: true,
            order: 0,
            description: '<p>Первоначальная настройка устройства: профили, аккаунты, приложения</p>',
        },
    },
    {
        id: 'screen',
        label: 'Защитное стекло',
        color: '#3b82f6',
        data: {
            title: 'Защитное стекло',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: false,
            isActive: true,
            order: 1,
            description: '<p>Профессиональная установка защитного стекла с гарантией нанесения</p>',
        },
    },
    {
        id: 'case',
        label: 'Чехол в подарок',
        color: '#ec4899',
        data: {
            title: 'Чехол в подарок',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: false,
            isActive: true,
            order: 2,
            description: '<p>Защитный чехол в подарок при покупке</p>',
        },
    },
    {
        id: 'insurance',
        label: 'Страховка от кражи',
        color: '#f43f5e',
        data: {
            title: 'Страховка от кражи',
            priceType: 'FIXED',
            priceValue: 0,
            isDefault: false,
            isActive: true,
            order: 3,
            description: '<p>Страхование устройства от кражи. Выплата до стоимости товара</p>',
        },
    },
];

// ─── Кнопки быстрой вставки шаблонов ─────────────────────────────────────────

interface TemplateButtonsProps {
    onInsert: (data: (typeof WARRANTY_TEMPLATES[0])['data']) => void;
    templates: typeof WARRANTY_TEMPLATES;
    label: string;
}

function TemplateButtons({ onInsert, templates, label }: TemplateButtonsProps) {
    return (
        <Box mb={2}>
            <Typography variant="caption" color="textSecondary" fontWeight={600} sx={{ display: 'block', mb: 1, letterSpacing: 0.5 }}>
                {label}
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
                {templates.map(t => (
                    <Tooltip key={t.id} title={`Вставить шаблон «${t.label}»`} placement="top">
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<FlashOnIcon sx={{ fontSize: 14 }} />}
                            onClick={() => onInsert(t.data)}
                            sx={{
                                borderColor: t.color,
                                color: t.color,
                                fontSize: 12,
                                py: 0.5,
                                px: 1.5,
                                borderRadius: 2,
                                '&:hover': { backgroundColor: t.color + '14', borderColor: t.color },
                            }}
                        >
                            {t.label}
                        </Button>
                    </Tooltip>
                ))}
            </Box>
        </Box>
    );
}

// ─── Блок опций с шаблонами ───────────────────────────────────────────────────

function OptionsSection() {
    const { getValues, setValue } = useFormContext();
    const [showHint, setShowHint] = useState(true);

    const insertWarrantyTemplate = (data: (typeof WARRANTY_TEMPLATES[0])['data']) => {
        const current = getValues('options') || [];
        setValue('options', [...current, { ...data }], { shouldDirty: true });
    };

    const insertAllWarranty = () => {
        const current = getValues('options') || [];
        const newOpts = WARRANTY_TEMPLATES.map(t => ({ ...t.data }));
        setValue('options', [...current, ...newOpts], { shouldDirty: true });
    };

    return (
        <Box mb={4} width="100%">
            <Typography variant="h6" color="primary" gutterBottom>3. Опции и цены (Варианты выбора)</Typography>
            <Divider sx={{ mb: 3 }} />

            {/* Подсказка */}
            <Collapse in={showHint}>
                <Alert
                    severity="info"
                    onClose={() => setShowHint(false)}
                    sx={{ mb: 3, borderRadius: 2, fontSize: 13 }}
                    icon={<AutoAwesomeIcon />}
                >
                    <strong>Быстрое создание</strong> — нажмите на любой шаблон ниже, чтобы добавить готовый вариант опции. Потом отредактируйте название, цену и описание под ваш товар.
                </Alert>
            </Collapse>

            {/* Шаблоны гарантий */}
            <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2, borderColor: '#e0e7ff', backgroundColor: '#f5f3ff08' }}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                        <AutoAwesomeIcon sx={{ color: '#6366f1', fontSize: 18 }} />
                        <Typography variant="subtitle2" fontWeight={700} color="#4338ca">Шаблоны гарантий</Typography>
                        <Chip label="SINGLE_CHOICE" size="small" sx={{ fontSize: 10, height: 20, backgroundColor: '#e0e7ff', color: '#4338ca' }} />
                    </Box>
                    <Button
                        size="small"
                        variant="contained"
                        startIcon={<ContentCopyIcon sx={{ fontSize: 14 }} />}
                        onClick={insertAllWarranty}
                        sx={{ fontSize: 11, py: 0.5, borderRadius: 2, backgroundColor: '#6366f1', '&:hover': { backgroundColor: '#4f46e5' } }}
                    >
                        Добавить все 3 варианта
                    </Button>
                </Box>
                <TemplateButtons
                    templates={WARRANTY_TEMPLATES}
                    label="Добавить по одному:"
                    onInsert={insertWarrantyTemplate}
                />
                <Typography variant="caption" color="textSecondary">
                    После вставки — скорректируйте цену (сейчас 0 BYN) и при необходимости уберите или добавьте пункты в описании.
                </Typography>
            </Paper>

            {/* Шаблоны доп. услуг */}
            <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2, borderColor: '#d1fae5', backgroundColor: '#f0fdf408' }}>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <AutoAwesomeIcon sx={{ color: '#10b981', fontSize: 18 }} />
                    <Typography variant="subtitle2" fontWeight={700} color="#065f46">Шаблоны дополнительных услуг</Typography>
                    <Chip label="MULTIPLE_CHOICE" size="small" sx={{ fontSize: 10, height: 20, backgroundColor: '#d1fae5', color: '#065f46' }} />
                </Box>
                <TemplateButtons
                    templates={SERVICE_TEMPLATES}
                    label="Добавить услугу:"
                    onInsert={insertWarrantyTemplate}
                />
                <Typography variant="caption" color="textSecondary">
                    Для MULTIPLE_CHOICE (доп. услуги) — каждая опция выбирается независимо, цены суммируются.
                </Typography>
            </Paper>

            {/* Сам массив опций */}
            <ArrayInput source="options" label="">
                <SimpleFormIterator
                    getItemLabel={(index) => `Опция #${index + 1}`}
                    sx={{
                        '.RaSimpleFormIterator-line': {
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                            p: 3,
                            mb: 2,
                            backgroundColor: 'background.paper',
                            boxShadow: 1,
                        },
                        '.RaSimpleFormIterator-form': {
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                            gap: 2,
                            width: '100%',
                        },
                    }}
                >
                    <Box gridColumn={{ xs: 'span 1', md: 'span 3' }}>
                        <TextInput source="title" label="Название опции" helperText="Напр. Базовая гарантия / Расширенная 2 года" fullWidth />
                    </Box>

                    <Box gridColumn={{ xs: 'span 1', md: 'span 3' }} sx={{ mb: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom>
                            Описание — используйте маркированный список (<code>&lt;ul&gt;&lt;li&gt;</code>) для красивого отображения на карточке гарантии
                        </Typography>
                        <RichTextInput
                            source="description"
                            label=""
                            sx={{
                                '& .tiptap': { minHeight: 150, maxHeight: 300, overflowY: 'auto' },
                                '& .ProseMirror': { minHeight: 150, maxHeight: 300, overflowY: 'auto' },
                            }}
                        />
                    </Box>

                    <SelectInput
                        source="priceType"
                        label="Тип цены"
                        choices={[
                            { id: 'FIXED', name: 'Фикс. сумма (BYN)' },
                            { id: 'PERCENTAGE', name: '% от стоимости товара' },
                        ]}
                        fullWidth
                    />
                    <NumberInput source="priceValue" label="Значение цены" fullWidth helperText="0 = бесплатно / включено" />
                    <NumberInput source="order" label="Сортировка (0 — выше всего)" defaultValue={0} fullWidth />

                    <Box display="flex" gap={3} alignItems="center">
                        <BooleanInput source="isDefault" label="Выбрано по умл." />
                        <BooleanInput source="isActive" label="Активно" />
                        <BooleanInput source="isRecommended" label="⭐ Популярный (плашка)" />
                    </Box>

                </SimpleFormIterator>
            </ArrayInput>
        </Box>
    );
}

// ─── Основные секции формы ────────────────────────────────────────────────────

const FormSections = () => (
    <>
        <Box mb={4} width="100%">
            <Typography variant="h6" color="primary" gutterBottom>1. Основная информация</Typography>
            <Divider sx={{ mb: 3 }} />

            <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                <Box gridColumn={{ xs: 'span 1', md: 'span 2' }}>
                    <TextInput source="title" label="Название группы" fullWidth helperText="Напр. Надёжная защита, Дополнительные услуги" />
                </Box>

                <SelectInput
                    source="type"
                    label="Вид выбора (Тип)"
                    choices={[
                        { id: 'SINGLE_CHOICE', name: 'Один вариант (Радиокнопки)' },
                        { id: 'MULTIPLE_CHOICE', name: 'Несколько вариантов (Чекбоксы)' },
                    ]}
                    fullWidth
                    helperText="SINGLE_CHOICE — выбор одного, MULTIPLE_CHOICE — выбор нескольких."
                />

                <SelectInput
                    source="displayType"
                    label="Стиль отображения (UI)"
                    choices={[
                        { id: 'ACCORDION', name: 'Аккордеон (Большой блок с иконкой)' },
                        { id: 'CHIPS', name: 'Чипсы (Компактные кнопки-плитки)' },
                    ]}
                    fullWidth
                    helperText="ACCORDION — классический вид, CHIPS — вид как выбор характеристик товара."
                />

                <NumberInput source="order" label="Порядок сортировки (0 — выше всего)" defaultValue={0} fullWidth />

                <BooleanInput source="isRequired" label="Обязательно для выбора" helperText="Покупатель не сможет завершить добавление без выбора" />
                <BooleanInput source="isActive" label="Группа активна на сайте" />
            </Box>
        </Box>

        <Box mb={4} width="100%">
            <Typography variant="h6" color="primary" gutterBottom>2. Применение и таргетинг</Typography>
            <Divider sx={{ mb: 3 }} />
            <Typography variant="body2" color="textSecondary" gutterBottom>
                Где именно будет выводиться это дополнение. Выберите категории — применится ко всем товарам в них, или привяжите к конкретным товарам.
            </Typography>

            <Box display="flex" flexDirection="column" gap={2} mt={2}>
                <ReferenceArrayInput source="categoryIds" reference="categories">
                    <SelectArrayInput label="Привязать к категориям (массово)" optionText="name" fullWidth />
                </ReferenceArrayInput>

                <ReferenceArrayInput source="productIds" reference="products">
                    <SelectArrayInput label="Привязать к конкретным товарам (точечно)" optionText="title" fullWidth />
                </ReferenceArrayInput>
            </Box>
        </Box>

        <OptionsSection />
    </>
);

// ─── List ─────────────────────────────────────────────────────────────────────

export const AddonGroupList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="title" label="Название группы" />
            <FunctionField label="Тип" render={(record: any) => (
                <Chip
                    label={record.type === 'SINGLE_CHOICE' ? 'Гарантия (слайдер)' : 'Доп. услуги (аккордеон)'}
                    size="small"
                    sx={{
                        backgroundColor: record.type === 'SINGLE_CHOICE' ? '#e0e7ff' : '#d1fae5',
                        color: record.type === 'SINGLE_CHOICE' ? '#4338ca' : '#065f46',
                        fontWeight: 700,
                        fontSize: 11,
                    }}
                />
            )} />
            <BooleanField source="isActive" label="Активна" />
            <EditButton />
        </Datagrid>
    </List>
);

// ─── Transform helpers ────────────────────────────────────────────────────────

const transformEdit = (data: any) => {
    const { id, categories, products, ...rest } = data;
    const options = rest.options?.map((opt: any) => {
        const { groupId, createdAt, updatedAt, ...optRest } = opt;
        if (optRest.priceValue === null || optRest.priceValue === '') optRest.priceValue = 0;
        if (!optRest.priceType) optRest.priceType = 'FIXED';
        return optRest;
    });
    return { ...rest, options };
};

const transformCreate = (data: any) => {
    const { id, ...rest } = data;
    if (!rest.displayType) rest.displayType = 'ACCORDION';
    const options = rest.options?.map((opt: any) => {
        const { id: optId, ...optRest } = opt;
        if (optRest.priceValue === null || optRest.priceValue === '') optRest.priceValue = 0;
        if (!optRest.priceType) optRest.priceType = 'FIXED';
        return optRest;
    });
    return { ...rest, options };
};

// ─── Edit & Create ────────────────────────────────────────────────────────────

const formSx = {
    maxWidth: 1000,
    '& .RaToolbar-root': {
        backgroundColor: 'transparent',
        borderTop: '1px solid',
        borderColor: 'divider',
    },
};

export const AddonGroupEdit = () => (
    <Edit transform={transformEdit}>
        <SimpleForm sx={formSx}>
            <FormSections />
        </SimpleForm>
    </Edit>
);

export const AddonGroupCreate = () => (
    <Create transform={transformCreate}>
        <SimpleForm
            defaultValues={{ type: 'SINGLE_CHOICE', displayType: 'ACCORDION', isRequired: false, isActive: true, order: 0 }}
            sx={formSx}
        >
            <FormSections />
        </SimpleForm>
    </Create>
);
