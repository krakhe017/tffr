import React,{useState} from 'react';import {ScrollView,Text,Alert,Image,View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {api,tokenStore} from '../api';import {t,errMsg,locale} from '../i18n';import {Screen,H,Input,Btn,Card,C} from '../ui';
const run=async(set,fn)=>{set(true);try{await fn();}catch(e){Alert.alert(errMsg(e));}set(false);};
export function AuthScreen({refresh}){
  const [mode,setMode]=useState('in');const [busy,setBusy]=useState(false);const [f,setF]=useState({});
  const set=k=>v=>setF(x=>({...x,[k]:v}));
  const go=()=>run(setBusy,async()=>{
    const r=await api(mode==='in'?'/auth/login':'/auth/register',{method:'POST',body:mode==='in'?{email:f.email,password:f.password}:{...f,locale}});
    await tokenStore.set(r.token);await refresh();});
  return(<ScrollView contentContainerStyle={{padding:20,paddingTop:70}} style={{backgroundColor:C.bg}} keyboardShouldPersistTaps="handled">
    <Text style={{fontSize:40,fontWeight:'900',color:C.a}}>SoulCash</Text><H>{mode==='in'?t('signIn'):t('signUp')}</H>
    {mode==='up'&&<><Input placeholder={t('firstName')} onChangeText={set('first_name')}/><Input placeholder={t('lastName')} onChangeText={set('last_name')}/>
      <Input placeholder={t('phone')} keyboardType="phone-pad" onChangeText={set('phone')}/><Input placeholder={t('docNumber')} onChangeText={set('doc_number')}/></>}
    <Input placeholder={t('email')} keyboardType="email-address" onChangeText={set('email')}/>
    <Input placeholder={t('password')} secureTextEntry onChangeText={set('password')}/>
    <Btn title={mode==='in'?t('signIn'):t('signUp')} busy={busy} onPress={go}/>
    <Btn ghost title={mode==='in'?t('signUp'):t('signIn')} onPress={()=>setMode(mode==='in'?'up':'in')}/></ScrollView>);
}
export function VerifyScreen({user,refresh}){
  const [e,setE]=useState('');const [p,setP]=useState('');const [busy,setBusy]=useState(false);
  const go=()=>run(setBusy,async()=>{
    if(!user.email_verified)await api('/auth/verify-email',{method:'POST',body:{code:e}});
    if(!user.phone_verified)await api('/auth/verify-phone',{method:'POST',body:{code:p}});await refresh();});
  return(<Screen><H>{t('verifyTitle')}</H>
    {!user.email_verified&&<Input placeholder={t('emailCode')} keyboardType="number-pad" maxLength={6} onChangeText={setE}/>}
    {!user.phone_verified&&<Input placeholder={t('phoneCode')} keyboardType="number-pad" onChangeText={setP}/>}
    <Btn title={t('verify')} busy={busy} onPress={go}/>
    <Btn ghost title={t('resend')} onPress={()=>run(()=>{},async()=>{if(!user.email_verified)await api('/auth/resend',{method:'POST',body:{channel:'email'}});
      if(!user.phone_verified)await api('/auth/resend',{method:'POST',body:{channel:'phone'}});})}/></Screen>);
}
export function KycScreen({user,refresh}){
  const [img,setImg]=useState({});const [busy,setBusy]=useState(false);
  const take=async(k)=>{
    const perm=await ImagePicker.requestCameraPermissionsAsync();if(!perm.granted)return;
    const r=await ImagePicker.launchCameraAsync({quality:0.85,cameraType:k==='selfie'?'front':'back',allowsEditing:false});
    if(r.canceled)return;const a=r.assets[0];
    if(Math.max(a.width,a.height)<1200)return Alert.alert(t('lowRes'));
    setImg(x=>({...x,[k]:a.uri}));};
  const submit=()=>run(setBusy,async()=>{
    const form=new FormData();for(const k of['front','back','selfie'])form.append(k,{uri:img[k],name:k+'.jpg',type:'image/jpeg'});
    await api('/kyc/submit',{method:'POST',form});await refresh();});
  const ready=img.front&&img.back&&img.selfie;
  return(<ScrollView style={{backgroundColor:C.bg}} contentContainerStyle={{padding:20,paddingTop:60}}><H>{t('kycTitle')}</H>
    {user.kyc_status==='rejected'&&<Text style={{color:C.bad,marginBottom:8}}>{t('kycRejected')}</Text>}
    <Text style={{color:C.mute,marginBottom:8}}>{t('kycHint')}</Text>
    {[['front','docFront'],['back','docBack'],['selfie','selfie']].map(([k,l])=>(
      <Card key={k}><Btn ghost title={(img[k]?'✓ ':'')+t(l)} onPress={()=>take(k)}/>{img[k]&&<Image source={{uri:img[k]}} style={{height:140,borderRadius:12}}/>}</Card>))}
    {ready&&<Btn title={t('submit')} busy={busy} onPress={submit}/>}</ScrollView>);
}
export const PendingScreen=({refresh})=>(<Screen><H>SoulCash</H><Text style={{color:C.ink,fontSize:16,marginBottom:16}}>{t('kycPending')}</Text><Btn title={t('refresh')} onPress={refresh}/></Screen>);
