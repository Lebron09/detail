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
    NumberInput,
    ArrayInput,
    SimpleFormIterator,
    BooleanField,
} from 'react-admin';
import { Box, Typography, Divider } from '@mui/material';
import { RichTextInput } from 'ra-input-rich-text';

const FormSections = () => (
    <>
        <Box mb={4} width="100%">
            <Typography variant="h6" color="primary" gutterBottom>1. Основная информация о группе</Typography>
            <Divider sx={{ mb: 3 }} />

            <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
                <Box gridColumn={{ xs: 'span 1', md: 'span 2' }}>
                    <TextInput source="title" label="Заголовок блока (аккордеона)" fullWidth helperText="Напр. Сервисное обслуживание, Надежная защита" />
                </Box>
                <NumberInput source="order" label="Порядок сортировки (0 — выше всего)" defaultValue={0} fullWidth />
                <BooleanInput source="isActive" label="Блок активен на странице" defaultValue={true} />
            </Box>
        </Box>

        <Box mb={4} width="100%">
            <Typography variant="h6" color="primary" gutterBottom>2. Пункты (Опции гарантии)</Typography>
            <Divider sx={{ mb: 3 }} />

            <ArrayInput source="items" label="">
                <SimpleFormIterator
                    getItemLabel={(index) => `Карточка гарантии #${index + 1}`}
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
                        <TextInput source="title" label="Название опции" helperText="Напр. Базовая, VIP, И т.д." fullWidth />
                    </Box>

                    <Box gridColumn={{ xs: 'span 1', md: 'span 3' }}>
                        <TextInput source="priceText" label="Текст с ценой / пометкой" helperText="Напр. Бесплатно, +100 BYN. Появится крупно на карточке." fullWidth />
                    </Box>

                    <Box gridColumn={{ xs: 'span 1', md: 'span 3' }} sx={{ mb: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom>
                            Описание — используйте маркированный список (<code>&lt;ul&gt;&lt;li&gt;</code>) для красивого отображения пунктов с галочками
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

                    <NumberInput source="order" label="Сортировка" defaultValue={0} fullWidth />

                    <Box display="flex" gap={3} alignItems="center">
                        <BooleanInput source="isActive" label="Активно" defaultValue={true} />
                        <BooleanInput source="isPopular" label="⭐ Популярная (плашка)" defaultValue={false} />
                    </Box>
                </SimpleFormIterator>
            </ArrayInput>
        </Box>
    </>
);

export const WarrantyGroupList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="title" label="Заголовок группы" />
            <BooleanField source="isActive" label="Активна" />
            <EditButton />
        </Datagrid>
    </List>
);

// ─── Transform helpers ────────────────────────────────────────────────────────

const transformEdit = (data: any) => {
    const { id, ...rest } = data;
    const items = rest.items?.map((item: any) => {
        const { groupId, createdAt, updatedAt, ...itemRest } = item;
        return itemRest;
    });
    return { ...rest, items };
};

const transformCreate = (data: any) => {
    const { id, ...rest } = data;
    const items = rest.items?.map((item: any) => {
        const { id: itemId, ...itemRest } = item;
        return itemRest;
    });
    return { ...rest, items };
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

export const WarrantyGroupEdit = () => (
    <Edit transform={transformEdit}>
        <SimpleForm sx={formSx}>
            <FormSections />
        </SimpleForm>
    </Edit>
);

export const WarrantyGroupCreate = () => (
    <Create transform={transformCreate}>
        <SimpleForm
            defaultValues={{ isActive: true, order: 0 }}
            sx={formSx}
        >
            <FormSections />
        </SimpleForm>
    </Create>
);
