
import React from 'react';

export const CartIcon = ({ width = 34, height = 34, color = "black", ...props }) => (
    <svg width={width} height={height} viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M8.92467 7.08333H29.75L26.9167 17H10.4503M28.3333 22.6667H11.3333L8.5 4.25H4.25M12.75 28.3333C12.75 29.1158 12.1157 29.75 11.3333 29.75C10.5509 29.75 9.91667 29.1158 9.91667 28.3333C9.91667 27.5509 10.5509 26.9167 11.3333 26.9167C12.1157 26.9167 12.75 27.5509 12.75 28.3333ZM28.3333 28.3333C28.3333 29.1158 27.6991 29.75 26.9167 29.75C26.1342 29.75 25.5 29.1158 25.5 28.3333C25.5 27.5509 26.1342 26.9167 26.9167 26.9167C27.6991 26.9167 28.3333 27.5509 28.3333 28.3333Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
