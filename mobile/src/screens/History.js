import React,{useCallback,useState} from 'react';import {FlatList,Text} from 'react-native';import {useFocusEffect} from '@react-navigation/native';
import {api} from '../api';import {t} from '../i18n';import {Screen,H,Card,C} from '../ui';import {Row} from './Home';
export default function History(){
  const [items,setItems]=useState([]);const [cur,setCur]=useState('usd');
  const load=async()=>{try{const [a,w]=await Promise.all([api('/transactions'),api('/wallet')]);setItems(a);setCur(w.currency);}catch{}};
  useFocusEffect(useCallback(()=>{load();},[]));
  const more=async()=>{if(!items.length)return;try{const n=await api('/transactions?before='+items[items.length-1].id);setItems(x=>[...x,...n]);}catch{}};
  return(<Screen><H>{t('history')}</H><FlatList data={items} keyExtractor={x=>String(x.id)} onEndReached={more} renderItem={({item})=><Card style={{paddingVertical:4}}><Row x={item} cur={cur}/></Card>}
    ListEmptyComponent={<Text style={{color:C.mute}}>{t('empty')}</Text>}/></Screen>);
}
