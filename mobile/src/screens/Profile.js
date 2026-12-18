import React from 'react';import {Text} from 'react-native';import {t} from '../i18n';import {Screen,H,Card,Btn,C} from '../ui';
export default function Profile({user,logout}){
  return(<Screen><H>{t('profile')}</H><Card><Text style={{fontSize:18,fontWeight:'700',color:C.ink}}>{user.first_name} {user.last_name}</Text>
    <Text style={{color:C.mute}}>{user.email}</Text><Text style={{color:C.mute}}>{user.phone}</Text><Text style={{color:C.a,marginTop:6}}>@{user.tag}</Text>
    <Text style={{color:C.ok,marginTop:6}}>✓ {user.kyc_status}</Text></Card><Btn ghost title={t('logout')} onPress={logout}/></Screen>);
}
