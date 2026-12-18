import React from 'react';import {Share,Text,View} from 'react-native';import QRCode from 'react-native-qrcode-svg';
import {t} from '../i18n';import {Screen,H,Btn,Card,C} from '../ui';
export default function Receive({user}){
  return(<Screen><H>{t('receive')}</H><Card style={{alignItems:'center'}}><QRCode value={'soulcash:'+user.tag} size={220}/>
    <Text style={{marginTop:14,color:C.mute}}>{t('yourTag')}</Text><Text style={{fontSize:22,fontWeight:'800',color:C.a}}>{user.tag}</Text></Card>
    <Btn title={t('share')} onPress={()=>Share.share({message:'SoulCash: '+user.tag})}/></Screen>);
}
