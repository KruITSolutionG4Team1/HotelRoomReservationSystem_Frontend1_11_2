import 'axios'

declare module 'axios'{
    export interface AxiosRequestConfig{
        skipAuthHandling?:boolean
    }

    export interface InternalAxiosRequestConfig {
        skipAuthhandling?:boolean
    }

    export interface ApiResponse<uk = unknown>{
        success?:boolean
        massage?:string
        data?:uk
    }

    export interface ApiErrorResponse{
        massage?:string
        errors?:Record<string,string[]>
    }
}