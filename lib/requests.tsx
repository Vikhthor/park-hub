import axios from "axios"
import type { AxiosInstance } from "axios";
import { useSessionStorage, useLocalStorage } from "../hooks/use-storage"

const HOST_URL = process.env.HOST_URL
// const [ organizationData, setOrganizationData ] = useSessionStorage("organization-data", {})

function getHeaders(customHeaders: Record<string, string> | null = {}){
    const [authToken, setAuthToken, removeAuthToken] = useSessionStorage("auth-token", "")

    let headers: Record<string, any> = {
        'Content-Type': 'application/json',
    }
    if(authToken){
        headers['Authorization'] = `Bearer ${authToken}`
    }
    if(customHeaders){
        headers = { ...headers, ...customHeaders}
    }
    
    return headers
}

export async function get(
    path="", 
    params: null | object =null, 
    headers: Record<string, string> | null = {}
){
    return axios.get(`${HOST_URL}${path}`,
        {
            headers: getHeaders(headers),
            params: params
        }).then((response)=>{
            return response.data
        }).catch(function (error) {
            let errMessage
            if (error.response) {
                console.log("Error Data: ", error.response.data);
                console.log("Error Request: ", error.request);
                errMessage = error.response.data.detail
            } else {
                console.log("Error Request: ", error.request);
            }
            // if(error.status === 401){
            //     setOrganizationData({})
            // }
            // console.log("Error Config: ", error.config);
            // return error.response.data
            if(errMessage){
                throw(errMessage)
            }
            throw("Request Failed")
        }
    )
}

export async function post(
    path="", 
    data={}, 
    headers: Record<string, string> | null = {},
    callback?: Function | undefined, 
    errCallback?: Function | undefined
){
    return axios.post<Record<string, any>>(`${HOST_URL}${path}`, data,
        {
            headers: getHeaders(headers)
        }).then((response)=>{
            if(callback){
                callback(response.data)
            }
            return response.data
        }).catch(function (error) {
            let errMessage
            if (error.response) {
                console.log("Error Data: ", error.response.data);
                console.log("Error Request: ", error.request);
                errMessage = error.response.data.detail
            } else {
                console.log("Error Request: ", error.request);
            }
            // if(error.status === 401){
            //     setOrganizationData({})
            // }
            // console.log("Error Config: ", error.config);
            if(errCallback){
                errCallback(error.response.data)
            }
            // return error.response.data
            if(errMessage){
                throw(errMessage)
            }
            throw("Request Failed")
        }
    )
    
}

export async function put(
    path="", 
    data={},
    headers: Record<string, string> | null = {}
){
    return axios.put(`${HOST_URL}${path}`, data,
        {
            headers: getHeaders(headers)
        }).then((response)=>{
            console.log(response.data)
            return response.data
        }).catch(function (error) {
            let errMessage
            if (error.response) {
                console.log("Error Data: ", error.response.data);
                console.log("Error Request: ", error.request);
                errMessage = error.response.data.detail
            } else {
                console.log("Error Request: ", error.request);
            }
            // if(error.status === 401){
            //     setOrganizationData({})
            // }
            // console.log("Error Config: ", error.config);
            if(errMessage){
                throw(errMessage)
            }
            throw("Request Failed")
        }
    )
    
}

export async function del(path=""){
    return axios.delete(`${HOST_URL}${path}`,
        {
            headers: getHeaders()
        }).then((response)=>{
            console.log(response.data)
            return response.data
        }).catch(function (error) {
            let errMessage
            if (error.response) {
                console.log("Error Data: ", error.response.data);
                console.log("Error Request: ", error.request);
                errMessage = error.response.data.detail
            } else {
                console.log("Error Request: ", error.request);
            }
            // if(error.status === 401){
            //     setOrganizationData({})
            // }
            // console.log("Error Config: ", error.config);
            if(errMessage){
                throw(errMessage)
            }
            throw("Request Failed")
        }
    )
    
}

const request = {
    "get": get,
    "post": post,
    "put": put,
    "delete": del
}

export default request