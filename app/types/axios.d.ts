import type { AxiosInstance } from "axios";

declare module '#app' {
    interface useNuxtApp{
        $api:AxiosInstance
    }
}

declare module 'vue'{
    interface ComponentCustomProperties{
        $api : AxiosInstance
    }
}


export {}