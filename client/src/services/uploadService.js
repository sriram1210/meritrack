import api, { getErrorMessage } from "./api";
const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read selected file"));
    reader.readAsDataURL(file);
});
export const uploadService = {
    async uploadFile(file) {
        try {
            const dataUrl = await fileToDataUrl(file);
            const res = await api.post("/upload", {
                fileName: file.name,
                mimeType: file.type,
                data: dataUrl,
            });
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to upload file"));
        }
    },
};
