import React,{useCallback,useState} from 'react';import {ScrollView,Text,View,RefreshControl} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';import {LinearGradient} from 'expo-linear-gradient';
import {api} from '../api';import {t,money} from '../i18n';import {Card,Btn,C} from '../ui';
export const Row=({x,cur})=>(<View style={{flexDirection:'row',justifyContent:'space-between',paddingVertical:8}}>
  <View><Text style={{color:C.ink,fontWeight:'600'}}>{x.first_name?(x.amount<0?'→ ':'← ')+x.first_name:x.kind}</Text><Text style={{color:C.mute,fontSize:12}}>{x.note||x.created_at}</Text></View>
  <Text style={{fontWeight:'700',color:x.amount<0?C.bad:C.ok}}>{money(x.amount,cur)}</Text></View>);
export default function Home({navigation}){
  const [w,setW]=useState({balance:0,currency:'usd',recent:[]});const [ref,setRef]=useState(false);
  const load=async()=>{setRef(true);try{setW(await api('/wallet'));}catch{}setRef(false);};
  useFocusEffect(useCallback(()=>{load();},[]));
  return(<ScrollView style={{backgroundColor:C.bg}} refreshControl={<RefreshControl refreshing={ref} onRefresh={load}/>} contentContainerStyle={{padding:20,paddingTop:60}}>
    <LinearGradient colors={[C.a,C.b]} style={{borderRadius:24,padding:24}}><Text style={{color:'#E0E7FF'}}>{t('balance')}</Text>
      <Text style={{color:'#fff',fontSize:40,fontWeight:'900'}}>{money(w.balance,w.currency)}</Text></LinearGradient>
    <View style={{flexDirection:'row',gap:8,marginTop:12}}>{[['topUp','TopUp'],['send','Send'],['receive','Receive']].map(([l,r])=>
      <View key={r} style={{flex:1}}><Btn ghost title={t(l)} onPress={()=>navigation.navigate(r)}/></View>)}</View>
    <Card>{w.recent.map(x=><Row key={x.id} x={x} cur={w.currency}/>)}{!w.recent.length&&<Text style={{color:C.mute}}>{t('empty')}</Text>}</Card></ScrollView>);
}
