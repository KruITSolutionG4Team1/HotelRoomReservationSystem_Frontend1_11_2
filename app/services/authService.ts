import { API_ENDPOINT ,TOKEN_KEY} from "~/utils/constants";
import type {LoginCredentials,RegisterData, AuthResponse,User}from '~/types/auth'
import { useApi } from "./api";

export const authService ={
    async login(credentials:LoginCredentials
    ):Promise<AuthResponse>{
        const api = useApi()
        const authToken = useCookie<string | null>(TOKEN_KEY, {
        default: () => null,
        sameSite: 'lax',
        secure: import.meta.env.PROD,
        path: '/'
        })
        const resopnse = await api.post<AuthResponse>(
            API_ENDPOINT.LOGIN,
            credentials,{skipAuthHandling:true}
        )
        const data = resopnse.data
        const token = data.access_token || data.accessToken || data.token
        if(!token){
            throw new Error('Authentication token was not returned by the server.')
        }
        authToken.value = token
        return data
    },

    async register (
        userData: RegisterData
    ): Promise<AuthResponse>{
        const api = useApi()

        const response = await api.post<AuthResponse>(
            API_ENDPOINT.REGISTER,
            userData
        )
        return response.data
    },
    async getprofile():Promise<User>{
        const api = useApi()

        const resopnse = await api.get<User>(
            API_ENDPOINT.PROFILE
        )
        return resopnse.data
    },
    async logout():Promise<void>{
        const api = useApi()

        const authToken = useCookie<string|null>(
            'hotel_access_token',
            {
                default:() => null,
                sameSite : 'lax',
                secure: import.meta.env.PROD,
                path:'/'            
            }
        )
        try {
            await api.post(API_ENDPOINT.LOGIN)
        } finally{
            authToken.value = null
        }
    },
    isauthenticated():boolean{
        const authToken = useCookie<string|null>(
            'hotel_access_token',{default:()=> null}

        )
        return !!authToken.value
    }
}