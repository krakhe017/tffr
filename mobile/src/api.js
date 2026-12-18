import * as SecureStore from 'expo-secure-store';
const BASE=process.env.EXPO_PUBLIC_API_URL;
export const tokenStore={get:()=>SecureStore.getItemAsync('t'),set:v=>SecureStore.setItemAsync('t',v),clear:()=>SecureStore.deleteItemAsync('t')};
export async function api(path,{method='GET',body,form}={}){
  const tk=await tokenStore.get();
  const res=await fetch(BASE+path,{method,headers:{...(tk?{Authorization:'Bearer '+tk}:{}),...(body?{'Content-Type':'application/json'}:{})},body:form||(body?JSON.stringify(body):undefined)});
  const j=await res.json().catch(()=>({}));
  if(!res.ok)throw Object.assign(new Error(j.error||'error'),{status:res.status});
  return j;
}
