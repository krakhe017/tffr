import React,{useEffect,useState} from 'react';import {Alert,Text,ScrollView} from 'react-native';import {useStripe} from '@stripe/stripe-react-native';
import {api} from '../api';import {t,errMsg,money,toCents} from '../i18n';import {H,Input,Btn,Card,C} from '../ui';
export default function TopUp({navigation}){
  const {initPaymentSheet,presentPaymentSheet}=useStripe();const [amt,setAmt]=useState('');const [q,setQ]=useState(null);const [busy,setBusy]=useState(false);const [code,setCode]=useState('');
  useEffect(()=>{const c=toCents(amt);if(c<500){setQ(null);return;}const id=setTimeout(()=>api('/topup/quote?amount='+c).then(setQ).catch(()=>setQ(null)),300);return()=>clearTimeout(id);},[amt]);
  const pay=async()=>{setBusy(true);try{
    const {clientSecret}=await api('/topup/intent',{method:'POST',body:{amount:toCents(amt)}});
    const i=await initPaymentSheet({paymentIntentClientSecret:clientSecret,merchantDisplayName:'SoulCash',allowsDelayedPaymentMethods:false,
      applePay:{merchantCountryCode:'US'},googlePay:{merchantCountryCode:'US',testEnv:__DEV__}});
    if(i.error)throw new Error(i.error.message);const p=await presentPaymentSheet();
    if(!p.error){Alert.alert(t('paid'));setAmt('');navigation.navigate('Home');}}catch(e){Alert.alert(errMsg(e));}setBusy(false);};
  const redeem=async()=>{try{const r=await api('/giftcards/redeem',{method:'POST',body:{code}});Alert.alert(t('sent'),money(r.credited));setCode('');navigation.navigate('Home');}catch(e){Alert.alert(errMsg(e));}};
  return(<ScrollView style={{backgroundColor:C.bg}} contentContainerStyle={{padding:20,paddingTop:60}}><H>{t('topUp')}</H>
    <Input placeholder={t('amount')} keyboardType="decimal-pad" value={amt} onChangeText={setAmt}/>
    {q&&<Card><Text style={{color:C.mute}}>{t('fee')}: {money(q.fee)}</Text><Text style={{color:C.ink,fontWeight:'800',fontSize:18}}>{t('total')}: {money(q.total)}</Text></Card>}
    <Text style={{color:C.mute,marginVertical:6}}>{t('payHint')}</Text><Btn title={t('pay')} busy={busy} onPress={()=>q&&pay()}/>
    <Card style={{marginTop:24}}><Input placeholder={t('giftCode')} autoCapitalize="characters" value={code} onChangeText={setCode}/><Btn ghost title={t('redeem')} onPress={redeem}/></Card></ScrollView>);
}
