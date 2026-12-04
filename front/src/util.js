// Mongoose sends a Date field over JSON as an ISO string, so it has to be
// turned back into a Date before it can be displayed.
export const formatDob = (value) => {
    if (!value) return 'Unknown';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Unknown';
    return date.toLocaleDateString('en-IE');
};
