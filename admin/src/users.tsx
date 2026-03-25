import { List, Datagrid, TextField, EmailField, DateField } from "react-admin";

export const UserList = () => (
    <List>
        <Datagrid rowClick="edit">
            <TextField source="id" label="ID" />
            <EmailField source="email" label="Email" />
            <TextField source="role" label="Роль" />
            <DateField source="createdAt" label="Дата создания" showTime />
        </Datagrid>
    </List>
);
