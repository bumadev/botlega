import axios from 'axios';
import Cookies from 'js-cookie';

export default function configAxios() {
    axios.defaults.baseURL = import.meta.env.VITE_APP_API_URL;

    axios.interceptors.request.use( config => {
        config.headers['Accept'] = 'application/json';

        const token = Cookies.get('token');
        if (token) config.headers['Authorization'] = `Bearer ${token}`;
        
        return config;
    });
}