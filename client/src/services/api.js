import axios from 'axios';import {auth} from './firebase';
const api=axios.create({baseURL:'/api'});api.interceptors.request.use(async config=>{const token=await auth?.currentUser?.getIdToken();if(token)config.headers.Authorization=`Bearer ${token}`;return config;});
api.interceptors.response.use(r=>r.data,err=>Promise.reject(new Error(err.response?.data?.message||err.message||'Request failed')));export default api;
