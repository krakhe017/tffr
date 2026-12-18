import React,{useState} from 'react';import {Alert,Text,View} from 'react-native';import {CameraView,useCameraPermissions} from 'expo-camera';
import {api} from '../api';import {t,errMsg,money,toCents} from '../i18n';import {Screen,H,Input,Btn,C} from '../ui';
export default function Send({navigation}){
  const [to,setTo]=useState('');const [amt,setAmt]=useState('');const [note,setNote]=useState('');const [who,setWho]=useState(null);
  const [scan,setScan]=useState(false);const [busy,setBusy]=useState(false);const [perm,ask]=useCameraPermissions();
  const look=async v=>{try{setWho(await api('/lookup?q='+encodeURIComponent(v)));}catch{setWho(null);}};
  const doSend=async()=>{setBusy(true);try{await api('/transfer',{method:'POST',body:{to,amount:toCents(amt),note:note||undefined}});
    Alert.alert(t('sent'));setAmt('');setNote('');navigation.navigate('Home');}catch(e){Alert.alert(errMsg(e));}setBusy(false);};
  const confirm=()=>Alert.alert(t('confirm'),`${money(toCents(amt))} → ${who?.name||to}`,[{text:'✕'},{text:'OK',onPress:doSend}]);
  if(scan)return(<CameraView style={{flex:1}} barcodeScannerSettings={{barcodeTypes:['qr']}} onBarcodeScanned={({data})=>{setScan(false);setTo(data);look(data);}}>
    <View style={{marginTop:60,padding:20}}><Btn ghost title="✕" onPress={()=>setScan(false)}/></View></CameraView>);
  return(<Screen><H>{t('send')}</H>
    <Input placeholder={t('recipient')} value={to} onChangeText={v=>{setTo(v);setWho(null);}} onEndEditing={e=>look(e.nativeEvent.text)}/>
    {who&&<Text style={{color:C.ok,marginLeft:6}}>✓ {who.name} · @{who.tag}</Text>}
    <Btn ghost title={t('scan')} onPress={async()=>{if(!perm?.granted)await ask();setScan(true);}}/>
    <Input placeholder={t('amount')} keyboardType="decimal-pad" value={amt} onChangeText={setAmt}/>
    <Input placeholder={t('note')} value={note} onChangeText={setNote}/>
    <Btn title={t('send')} busy={busy} onPress={()=>toCents(amt)>0&&to?confirm():null}/></Screen>);
}
