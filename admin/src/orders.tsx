import {
    List,
    Datagrid,
    TextField,
    DateField,
    ReferenceField,
    FunctionField
} from "react-admin";
import { Chip, Typography } from "@mui/material";
import { getStatusColor, getStatusLabel } from './utils/orderStatus';

export const OrderList = () => (
    <List>
        <Datagrid rowClick="edit" sx={{ '& .column-id': { fontWeight: 'bold' } }}>
            <TextField source="id" label="ID" />
            <ReferenceField source="userId" reference="users" label="Клиент" link="show">
                <TextField source="email" />
            </ReferenceField>
            <FunctionField
                label="Статус"
                sortBy="status"
                render={(record: any) => (
                    <Chip
                        label={getStatusLabel(record.status)}
                        color={getStatusColor(record.status)}
                        size="small"
                        sx={{ fontWeight: 'bold' }}
                    />
                )}
            />
            <FunctionField
                label="Сумма"
                sortBy="totalAmount"
                render={(record: any) => (
                    <Typography fontWeight="bold">
                        {record.totalAmount?.toLocaleString('ru-RU')} BYN
                    </Typography>
                )}
            />
            <DateField source="createdAt" label="Создан" showTime />
        </Datagrid>
    </List>
);
