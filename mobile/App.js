import React,{useCallback,useEffect,useState} from 'react';import {ActivityIndicator,View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StripeProvider} from '@stripe/stripe-react-native';import {Ionicons} from '@expo/vector-icons';import {StatusBar} from 'expo-status-bar';
import {api,tokenStore} from './src/api';import {t} from './src/i18n';import {C} from './src/ui';
import {AuthScreen,VerifyScreen,KycScreen,PendingScreen} from './src/screens/Auth';
import Home from './src/screens/Home';import Send from './src/screens/Send';import Receive from './src/screens/Receive';
import TopUp from './src/screens/TopUp';import History from './src/screens/History';import Profile from './src/screens/Profile';
const Tab=createBottomTabNavigator();
const icons={Home:'home',TopUp:'add-circle',Send:'paper-plane',Receive:'qr-code',History:'time',Profile:'person'};
export default function App(){
  const [user,setUser]=useState(null);const [ready,setReady]=useState(false);
  const refresh=useCallback(async()=>{try{setUser(await api('/me'));}catch{setUser(null);}setReady(true);},[]);
  const logout=async()=>{await tokenStore.clear();setUser(null);};
  useEffect(()=>{refresh();},[]);
  if(!ready)return<View style={{flex:1,justifyContent:'center'}}><ActivityIndicator color={C.a}/></View>;
  let body;
  if(!user)body=<AuthScreen refresh={refresh}/>;
  else if(!user.email_verified||!user.phone_verified)body=<VerifyScreen user={user} refresh={refresh}/>;
  else if(user.kyc_status==='none'||user.kyc_status==='rejected')body=<KycScreen user={user} refresh={refresh}/>;
  else if(user.kyc_status==='pending')body=<PendingScreen refresh={refresh}/>;
  else body=(<NavigationContainer><Tab.Navigator screenOptions={({route})=>({headerShown:false,tabBarActiveTintColor:C.a,
    tabBarIcon:({color,size})=><Ionicons name={icons[route.name]} size={size} color={color}/>})}>
    <Tab.Screen name="Home" component={Home} options={{title:t('home')}}/>
    <Tab.Screen name="TopUp" component={TopUp} options={{title:t('topUp')}}/>
    <Tab.Screen name="Send" component={Send} options={{title:t('send')}}/>
    <Tab.Screen name="Receive" options={{title:t('receive')}}>{()=><Receive user={user}/>}</Tab.Screen>
    <Tab.Screen name="History" component={History} options={{title:t('history')}}/>
    <Tab.Screen name="Profile" options={{title:t('profile')}}>{()=><Profile user={user} logout={logout}/>}</Tab.Screen>
  </Tab.Navigator></NavigationContainer>);
  return<StripeProvider publishableKey={process.env.EXPO_PUBLIC_STRIPE_PK} merchantIdentifier="merchant.com.soulcash.app"><StatusBar style="dark"/>{body}</StripeProvider>;
}
