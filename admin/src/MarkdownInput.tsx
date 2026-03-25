import { useInput } from 'react-admin';
import type { InputProps } from 'ra-core';
import MDEditor from '@uiw/react-md-editor';
import { Box, Typography, useTheme } from '@mui/material';

interface MarkdownInputProps extends InputProps<any> {
    label?: string;
}

export const MarkdownInput = (props: MarkdownInputProps) => {
    const {
        field,
        fieldState: { isTouched, invalid, error },
        formState: { isSubmitted },
        isRequired
    } = useInput(props);

    const theme = useTheme();
    const label = props.label || props.source;

    return (
        <Box mb={2} sx={{ width: '100%' }}>
            <Typography variant="caption" color="textSecondary" sx={{ mb: 1, display: 'block' }}>
                {label} {isRequired ? '*' : ''}
            </Typography>
            <Box 
                data-color-mode={theme.palette.mode} 
                sx={{ 
                    borderRadius: 1, 
                    overflow: 'hidden', 
                    border: '1px solid', 
                    borderColor: invalid && (isTouched || isSubmitted) ? 'error.main' : 'divider'
                }}
            >
                <MDEditor
                    value={field.value || ''}
                    onChange={(val) => field.onChange(val || '')}
                    height={400}
                    preview="live"
                    style={{ border: 'none', borderRadius: 0 }}
                />
            </Box>
            {(isTouched || isSubmitted) && invalid && (
                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    {error?.message}
                </Typography>
            )}
        </Box>
    );
};
