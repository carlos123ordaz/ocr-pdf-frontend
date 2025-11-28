const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
class ApiService {
    async healthCheck() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            if (!response.ok) {
                throw new Error('API no disponible');
            }
            return await response.json();
        } catch (error) {
            console.error('Error en health check:', error);
            throw error;
        }
    }
    async procesarArchivo(file, incluirTextoRaw = false) {
        try {
            const formData = new FormData();
            formData.append('archivo', file);

            const url = new URL(`${API_BASE_URL}/procesar`);
            if (incluirTextoRaw) {
                url.searchParams.append('incluir_texto_raw', 'true');
            }

            const response = await fetch(url, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Error al procesar archivo');
            }

            return await response.json();
        } catch (error) {
            console.error('Error al procesar archivo:', error);
            throw error;
        }
    }
    async procesarArchivosBatch(files) {
        try {
            const formData = new FormData();
            files.forEach(file => {
                formData.append('archivos', file);
            });

            const url = new URL(`${API_BASE_URL}/procesar-batch`);
            const response = await fetch(url, {
                method: 'POST',
                body: formData,
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Error al procesar archivos');
            }
            return await response.json();
        } catch (error) {
            console.error('Error al procesar archivos batch:', error);
            throw error;
        }
    }
}

const apiService = new ApiService();
export default apiService;